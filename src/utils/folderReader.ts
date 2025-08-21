import fs from "fs";
import path from "path";

/**
 * Reads all .ts and .js files from a given directory.
 * @param dirPath - The directory to read from.
 * @returns Array of absolute file paths.
 */

export function readFiles(dirPath: string): string[] {

    if (!fs.existsSync(dirPath)) {

        console.error(`Directory does not exist: ${dirPath}`);
        return [];
    }

    return fs.readdirSync(dirPath)
        .filter(file => file.endsWith(".ts") || file.endsWith(".js"))
        .map(file => path.join(dirPath, file));
}