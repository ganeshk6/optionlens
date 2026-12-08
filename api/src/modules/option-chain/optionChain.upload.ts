
import multer from "multer";

const storage = multer.memoryStorage();

const fileFilter: multer.Options["fileFilter"] = (_req,file,callback) => {
    const isCsv =
        file.originalname.toLowerCase().endsWith(".csv") &&
        (file.mimetype === "text/csv" ||
            file.mimetype === "application/vnd.ms-excel" ||
            file.mimetype === "application/csv");

    if (!isCsv) {
        return callback(new Error("Only CSV files are allowed"));
    }

    callback(null, true);
};

export const csvUpload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
    },
});
