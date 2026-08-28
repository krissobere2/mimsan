import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { buildFibonacciTable, MAX_DIMENSION } from "../lib/fibonacci.js";

const router = Router();

router.use(requireAuth);

router.get("/", (req, res) => {
    const { rows: rawRows, cols: rawCols } = req.query;

    if (rawRows === undefined && rawCols === undefined) {
        return res.render("fibonacci", { rows: "", cols: "", table: null, error: null });
    }

    const rows = parseInt(rawRows, 10);
    const cols = parseInt(rawCols, 10);
    const isValid = Number.isInteger(rows) && Number.isInteger(cols)
        && rows >= 1 && cols >= 1 && rows <= MAX_DIMENSION && cols <= MAX_DIMENSION;

    if (!isValid) {
        return res.render("fibonacci", {
            rows: rawRows || "",
            cols: rawCols || "",
            table: null,
            error: `Rows and columns must both be whole numbers between 1 and ${MAX_DIMENSION}.`,
        });
    }

    res.render("fibonacci", { rows, cols, table: buildFibonacciTable(rows, cols), error: null });
});

export default router;
