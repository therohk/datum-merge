import { deepClone, deepEquals } from "../src/datum-utils.js";
import { mergeVectors, UpdateCode } from "../src/merge-low.js";
import { immutableDeepMerge, immutableMerge } from "../src/merge-high.js";

describe("validate-merge-utils", () => {

    test("should merge scalar fields with update code", async () => {
        const lhsS: any = { y: "t", z: "t" };
        const rhsS: any = { x: "s", z: "s" };

        expect(immutableMerge(lhsS, lhsS, UpdateCode.B)).toEqual(lhsS);
        expect(immutableMerge({}, rhsS, UpdateCode.B)).toEqual(rhsS);
        expect(immutableMerge(rhsS, {}, UpdateCode.B)).toEqual(rhsS);

        //scalar merge
        expect(immutableMerge(lhsS, rhsS, UpdateCode.B)).toEqual({ x: "s", y: "t", z: "s" });
        expect(immutableMerge(lhsS, rhsS, UpdateCode.U)).toEqual({ y: "t", z: "s" });
        expect(immutableMerge(lhsS, rhsS, UpdateCode.H)).toEqual({ y: "t", z: "s" });
        expect(immutableMerge(lhsS, rhsS, UpdateCode.D)).toEqual({ y: "t", z: "t" });
        expect(immutableMerge(lhsS, rhsS, UpdateCode.I)).toEqual({ x: "s", y: "t", z: "t" });
        expect(immutableMerge(lhsS, rhsS, UpdateCode.Y)).toEqual({ x: "s", y: "t", z: "s" });
        expect(immutableMerge(lhsS, rhsS, UpdateCode.N)).toStrictEqual(lhsS);

        //scalar unset
        lhsS["d"] = "t";
        rhsS["d"] = undefined;
        expect(immutableMerge(lhsS, rhsS, UpdateCode.D)).toEqual({ y: "t", z: "t" });
        expect(immutableMerge(lhsS, rhsS, UpdateCode.U)).toEqual({ y: "t", z: "s" });
        expect(immutableMerge(lhsS, rhsS, UpdateCode.Y)).toEqual({ x: "s", y: "t", z: "s" });
        expect(immutableMerge(lhsS, rhsS, UpdateCode.N)).toStrictEqual(lhsS);

        //scalar type check
        expect(() => { immutableMerge(lhsS, { y: 5 }, UpdateCode.B) }).toThrow();
        // expect(() => { immutableMerge({ x: null }, rhsS, UpdateCode.B) }).toThrow();
        // expect(() => { immutableMerge({ x: undefined }, rhsS, UpdateCode.B) }).toThrow();
        expect(immutableMerge({ x: null }, rhsS, UpdateCode.B)).toEqual(rhsS);
        expect(immutableMerge({ x: undefined }, rhsS, UpdateCode.B)).toEqual(rhsS);

    });

    test("should merge vector fields with update code", async () => {

        const uc = UpdateCode.B;
        const lhs = { a: ["11", "22", "33"], tv: ["t"], ts: "ts" };
        const rhs = { a: ["33", "22", "44"], tv: "s", sv: ["11", "22", "11"], ss: "ss" };
        const lhsCopy = deepClone(lhs);
        const rhsCopy = deepClone(rhs);

        expect(immutableMerge(lhs, lhs, UpdateCode.Y, UpdateCode.XR)).toEqual(lhs);
        expect(immutableMerge(lhs, {}, UpdateCode.Y, UpdateCode.XR)).toEqual(lhs);
        expect(immutableMerge({}, lhs, UpdateCode.Y, UpdateCode.XR)).toEqual(lhs);
        expect(immutableMerge({}, rhs, uc, UpdateCode.XS)).toEqual(rhs);
        expect(immutableMerge(rhs, {}, uc, UpdateCode.XF)).toEqual(rhs);

        //vector set operations
        expect(immutableMerge(lhs, rhs, uc, UpdateCode.XM).a).toEqual(["11", "22", "33", "44"]);
        expect(immutableMerge(lhs, rhs, uc, UpdateCode.XD).a).toEqual(["11"]);
        expect(immutableMerge(lhs, rhs, uc, UpdateCode.XI).a).toEqual(["22", "33"]);
        //vector collections
        expect(immutableMerge(lhs, rhs, uc, UpdateCode.XR).a).toEqual(["33", "22", "44"]);
        expect(immutableMerge(lhs, rhs, uc, UpdateCode.XS).a).toEqual(["11", "22", "33", "33", "22", "44"]);
        expect(immutableMerge(lhs, rhs, uc, UpdateCode.XF).a).toEqual(["33", "22", "44", "11", "22", "33"]);

        //scalar into vector
        expect(immutableMerge(lhs, rhs, uc, UpdateCode.XR).tv).toEqual(["s"]);
        expect(immutableMerge(lhs, rhs, uc, UpdateCode.XS).tv).toEqual(["t", "s"]);
        expect(immutableMerge(lhs, rhs, uc, UpdateCode.XF).tv).toEqual(["s", "t"]);
        expect(immutableMerge(lhs, rhs, uc, UpdateCode.XM).tv).toEqual(["t", "s"]);
        expect(immutableMerge(lhs, { tv: "t" }, uc, UpdateCode.XI).tv).toEqual(["t"]);
        expect(immutableMerge(lhs, { tv: "s" }, uc, UpdateCode.XI).tv).toEqual(undefined);
        expect(immutableMerge(lhs, { tv: "t" }, uc, UpdateCode.XD).tv).toEqual(undefined);
        expect(immutableMerge(lhs, { tv: "s" }, uc, UpdateCode.XD).tv).toEqual(["t"]);

        //blank into vector
        expect(immutableMerge(lhs, { a: [] }, uc, UpdateCode.XM).a).toEqual(lhs.a);
        expect(immutableMerge(lhs, { a: [] }, uc, UpdateCode.XI).a).toEqual(undefined);
        expect(immutableMerge(lhs, { a: [] }, uc, UpdateCode.XR).a).toEqual(undefined);
        expect(immutableMerge(lhs, { a: [] }, uc, UpdateCode.Y).a).toEqual([]);

        //vector into empty
        expect(immutableMerge({}, rhs, uc, UpdateCode.XM).sv).toEqual(["11", "22"]);
        expect(immutableMerge(lhs, rhs, uc, UpdateCode.XM).sv).toEqual(["11", "22"]);
        expect(immutableMerge(lhs, rhs, uc, UpdateCode.XD).sv).toEqual(undefined);
        expect(immutableMerge(lhs, rhs, uc, UpdateCode.XI).sv).toEqual(undefined);
        expect(immutableMerge(lhs, rhs, uc, UpdateCode.XR).sv).toEqual(rhs.sv);
        expect(immutableMerge(lhs, rhs, uc, UpdateCode.XS).sv).toEqual(rhs.sv);
        expect(immutableMerge(lhs, rhs, uc, UpdateCode.XF).sv).toEqual(rhs.sv);

        //vector type check
        expect(() => { immutableMerge(lhs, { ts: ["s1", "s2"] }, uc, UpdateCode.XM) }).toThrow();
        // expect(() => { immutableMerge({ sv: null }, rhs, uc, UpdateCode.XM) }).toThrow();
        // expect(() => { immutableMerge({ sv: undefined }, rhs, uc, UpdateCode.XM) }).toThrow();
        expect(immutableMerge({ sv: null }, rhs, uc, UpdateCode.XF)).toEqual(rhs);
        expect(immutableMerge({ sv: undefined }, rhs, uc, UpdateCode.XS)).toEqual(rhs);

        //large vectors
        expect(mergeVectors(UpdateCode.XM, lhs.a, rhs.a)).toEqual(["11", "22", "33", "44"]);
        expect(mergeVectors(UpdateCode.XI, lhs.a, rhs.a)).toEqual(["22", "33"]);
        expect(mergeVectors(UpdateCode.XD, lhs.a, rhs.a)).toEqual(["11"]);
        expect(mergeVectors(UpdateCode.XD, rhs.a, lhs.a)).toEqual(["44"]);
        expect(mergeVectors(UpdateCode.XS, lhs.a, rhs.a).length).toEqual(6);

        const objLhs = [{ x: "11" }, { b: "22" }, { y: "33" }];
        const objRhs = [{ y: "33" }, { b: "22" }, { z: "11" }];
        expect(mergeVectors(UpdateCode.XM, objLhs, objRhs, deepEquals).length).toEqual(4);
        expect(mergeVectors(UpdateCode.XI, objLhs, objRhs, deepEquals).length).toEqual(2);
        expect(mergeVectors(UpdateCode.XD, objLhs, objRhs, deepEquals)).toEqual([{ x: "11" }]);
        expect(mergeVectors(UpdateCode.XD, objRhs, objLhs, deepEquals)).toEqual([{ z: "11" }]);
        expect(mergeVectors(UpdateCode.XS, objLhs, objRhs, deepEquals).length).toEqual(6);

        //no side effects
        expect(lhsCopy).toStrictEqual(lhs);
        expect(rhsCopy).toStrictEqual(rhs);

    });

    test("should merge nested fields with update code", async () => {

        const sc = UpdateCode.B;
        const vc = UpdateCode.XM;
        const lhs = { o: { a: ["11", "22", "33"], b: "t", k: "t" }, ox: { n: 1 }, tv: ["t"], ts: "ts" };
        const rhs = { o: { a: ["33", "22", "44"], b: "s" }, ox: { m: "z" }, tv: ["s"], ss: "ss" };

        //fallback to scalar
        expect(immutableMerge(lhs, rhs, sc, vc).o).toMatchObject(rhs.o);

        //nested vector
        expect(immutableDeepMerge(lhs, rhs, sc, vc, UpdateCode.N).o).toEqual(lhs.o);
        expect(immutableDeepMerge(lhs, rhs, sc, vc, UpdateCode.Y).o).toEqual(rhs.o);
        expect(immutableDeepMerge(lhs, rhs, sc, vc, UpdateCode.XM).o).toEqual({ a: ["11", "22", "33", "44"], b: "s", k: "t" });

        //nested object array
        const deepT = { oa: { v: [{ x: "a" }, { c: "z" }, { b: "v" }] }, o: { z: ["a", "b"], b: "t" }, del: "x" };
        const deepS = { oa: { v: [{ y: "b" }, { b: "v" }] }, o: { z: ["c"], b: "s" } };
        const tCopy = deepClone(deepT);
        const sCopy = deepClone(deepS);

        expect(immutableDeepMerge(deepS, deepS, UpdateCode.B, UpdateCode.XM, UpdateCode.N)).toEqual(deepS);
        expect(immutableDeepMerge(deepT, deepS, UpdateCode.Y, UpdateCode.N, UpdateCode.XR)).toMatchObject(deepS);
        expect(immutableDeepMerge(deepS, deepT, UpdateCode.Y, UpdateCode.Y, UpdateCode.Y)).toEqual(deepT);

        expect(immutableDeepMerge(deepT, deepS, sc, UpdateCode.XS, UpdateCode.N).oa.v.length).toBe(3);
        expect(immutableDeepMerge(deepT, deepS, sc, UpdateCode.XS, UpdateCode.Y).oa.v.length).toBe(2);
        expect(immutableDeepMerge(deepT, deepS, sc, UpdateCode.XM, UpdateCode.I).oa.v.length).toBe(4);
        expect(immutableDeepMerge(deepT, deepS, sc, UpdateCode.XS, UpdateCode.XS).oa.v.length).toBe(5);

        expect(immutableDeepMerge(deepT, deepS, sc, UpdateCode.N, UpdateCode.XI).oa.v.length).toBe(1);
        expect(immutableDeepMerge(deepT, deepS, sc, UpdateCode.N, UpdateCode.XD).oa.v.length).toBe(2);
        expect(immutableDeepMerge(deepT, deepS, sc, UpdateCode.N, UpdateCode.XM).oa.v.length).toBe(4);

        const deepT1 = { oT: { v: "a" }, oE: { z: ["a", "b"], b: "t" }, oD: { a: "x" }, oC1: { a: "x" }, oC2: null, };
        const deepS1 = { oT: { v: "a" }, oE: { z: ["b", "a"], b: "s" }, oN: { x: "a" }, oC2: { a: "x" }, oC1: null, };

        expect(immutableDeepMerge(deepT1, deepS1, sc, vc, UpdateCode.N)).toEqual(deepT1);
        expect(immutableDeepMerge(deepT1, deepS1, sc, vc, UpdateCode.Y).oE).toEqual(deepS1.oE);
        expect(immutableDeepMerge(deepT1, deepS1, sc, vc, UpdateCode.F).oE).toEqual({ z: ["a", "b"], b: "s" });
        expect(immutableDeepMerge(deepT1, deepS1, sc, vc, UpdateCode.XR).oN).toEqual([{ x: "a" }]);

        //no side effects
        expect(tCopy).toStrictEqual(deepT);
        expect(sCopy).toStrictEqual(deepS);
    });

});
