import express from "express";
import ExcelJS from "exceljs";
import Effort from "../models/Effort.js";
import { getLocalDateString, getWeekEnd, getWeekStart } from "../utils/date.js";

const router = express.Router();
const categories = ["Easy", "Hard", "Extraordinary"];

function emptyCategoryCounts() {
  return Object.fromEntries(categories.map((category) => [category, 0]));
}

function normalizeEffort(body) {
  return {
    date: body.date || getLocalDateString(),
    description: body.description,
    category: body.category,
    durationMinutes: Number(body.durationMinutes) || 0,
    notes: body.notes || "",
  };
}

function createSummary(key, extra = {}) {
  return {
    key,
    total: 0,
    totalMinutes: 0,
    categoryCounts: emptyCategoryCounts(),
    ...extra,
  };
}

function addEffortToSummary(summary, effort) {
  summary.total += 1;
  summary.totalMinutes += effort.durationMinutes;
  summary.categoryCounts[effort.category] += 1;
}

function isDateString(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value || "");
}

router.post("/", async (req, res, next) => {
  try {
    const effort = await Effort.create(normalizeEffort(req.body));
    res.status(201).json(effort);
  } catch (error) {
    if (error.name === "ValidationError") {
      error.status = 400;
    }
    next(error);
  }
});

router.get("/today", async (req, res, next) => {
  try {
    const date = req.query.date || getLocalDateString();
    const efforts = await Effort.find({ date }).sort({ createdAt: -1 });
    const categoryCounts = emptyCategoryCounts();
    let totalMinutes = 0;

    efforts.forEach((effort) => {
      categoryCounts[effort.category] += 1;
      totalMinutes += effort.durationMinutes;
    });

    res.json({
      date,
      total: efforts.length,
      totalMinutes,
      categoryCounts,
      efforts,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/insights", async (req, res, next) => {
  try {
    const endDate = req.query.endDate || getLocalDateString();
    const days = Math.min(Math.max(Number(req.query.days) || 30, 1), 3660);
    let startDate = req.query.startDate;

    if (!isDateString(endDate) || (startDate && !isDateString(startDate))) {
      return res.status(400).json({ message: "Use dates in YYYY-MM-DD format." });
    }

    if (!startDate) {
      const start = new Date(`${endDate}T00:00:00`);
      start.setDate(start.getDate() - (days - 1));
      startDate = getLocalDateString(start);
    }

    if (startDate > endDate) {
      return res
        .status(400)
        .json({ message: "Start date must be before the end date." });
    }

    const efforts = await Effort.find({
      date: { $gte: startDate, $lte: endDate },
    }).sort({ date: 1, createdAt: 1 });

    const dayMap = new Map();
    const weekMap = new Map();
    const monthMap = new Map();
    const yearMap = new Map();
    const categoryCounts = emptyCategoryCounts();
    let totalMinutes = 0;

    efforts.forEach((effort) => {
      const day =
        dayMap.get(effort.date) ||
        createSummary(effort.date, { date: effort.date });
      addEffortToSummary(day, effort);
      dayMap.set(effort.date, day);

      const weekStart = getWeekStart(effort.date);
      const week =
        weekMap.get(weekStart) ||
        createSummary(weekStart, {
          weekStart,
          weekEnd: getWeekEnd(weekStart),
        });
      addEffortToSummary(week, effort);
      weekMap.set(weekStart, week);

      const month = effort.date.slice(0, 7);
      const monthSummary =
        monthMap.get(month) || createSummary(month, { month });
      addEffortToSummary(monthSummary, effort);
      monthMap.set(month, monthSummary);

      const year = effort.date.slice(0, 4);
      const yearSummary = yearMap.get(year) || createSummary(year, { year });
      addEffortToSummary(yearSummary, effort);
      yearMap.set(year, yearSummary);

      categoryCounts[effort.category] += 1;
      totalMinutes += effort.durationMinutes;
    });

    const dayWise = Array.from(dayMap.values());
    const weekWise = Array.from(weekMap.values());
    const monthWise = Array.from(monthMap.values());
    const yearWise = Array.from(yearMap.values());
    const bestDay =
      [...dayWise].sort(
        (a, b) => b.totalMinutes - a.totalMinutes || b.total - a.total,
      )[0] || null;

    res.json({
      range: { startDate, endDate },
      totals: {
        efforts: efforts.length,
        totalMinutes,
        categoryCounts,
      },
      bestDay,
      dayWise,
      weekWise,
      monthWise,
      yearWise,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/export", async (_req, res, next) => {
  try {
    const efforts = await Effort.find().sort({ date: -1, createdAt: -1 });
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Efforts");

    sheet.columns = [
      { header: "Date", key: "date", width: 14 },
      { header: "What I did", key: "description", width: 42 },
      { header: "Category", key: "category", width: 18 },
      { header: "Time spent (minutes)", key: "durationMinutes", width: 22 },
      { header: "Notes / reflection", key: "notes", width: 50 },
      { header: "Created at", key: "createdAt", width: 24 },
    ];

    efforts.forEach((effort) => {
      sheet.addRow({
        date: effort.date,
        description: effort.description,
        category: effort.category,
        durationMinutes: effort.durationMinutes,
        notes: effort.notes,
        createdAt: effort.createdAt,
      });
    });

    sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
    sheet.getRow(1).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF315A4A" },
    };
    sheet.views = [{ state: "frozen", ySplit: 1 }];
    sheet.autoFilter = "A1:F1";

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="effort-tracker-${getLocalDateString()}.xlsx"`,
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    const category = req.query.category;
    const search = req.query.search?.trim();
    const startDate = req.query.startDate;
    const endDate = req.query.endDate;

    if (category && categories.includes(category)) {
      filter.category = category;
    }

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = startDate;
      if (endDate) filter.date.$lte = endDate;
    }

    if (search) {
      filter.$or = [
        { description: { $regex: search, $options: "i" } },
        { notes: { $regex: search, $options: "i" } },
      ];
    }

    const efforts = await Effort.find(filter).sort({ date: -1, createdAt: -1 });
    res.json(efforts);
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const effort = await Effort.findByIdAndUpdate(
      req.params.id,
      normalizeEffort(req.body),
      {
        new: true,
        runValidators: true,
      },
    );

    if (!effort) {
      return res.status(404).json({ message: "Effort not found." });
    }

    res.json(effort);
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      error.status = 400;
    }
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const effort = await Effort.findByIdAndDelete(req.params.id);

    if (!effort) {
      return res.status(404).json({ message: "Effort not found." });
    }

    res.json({ message: "Effort deleted.", id: effort._id });
  } catch (error) {
    if (error.name === "CastError") {
      error.status = 400;
    }
    next(error);
  }
});

export default router;
