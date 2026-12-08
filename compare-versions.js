const fs = require("node:fs");
const SEMANTIC_VERSION_REGEXP = /^\d+\.\d+\.\d+$/;

/**
 * Returns -1 if the base version is LESS than the target version
 * Returns 0 if the base version is EQUAL TO the target version
 * Returns 1 if the base version is GREATER than the target version
 *
 * -1 is expected to be returned as the target version must be larger than the base in order to merge.
 *
 * This should only be used for semantic versions that match `x.x.x` patterns!
 * This may not produce correct comparisons for beta versions or other strings that do not match that pattern.
 *
 * @type {(baseVersion: string, targetVersion: string) => number}
 */
const semverCompare = new Intl.Collator("en", {numeric: true}).compare;

function main() {
    const {BASE_BRANCH_FILE_PATH, HEAD_REF_FILE_PATH} = process.env;
    if (!BASE_BRANCH_FILE_PATH || !HEAD_REF_FILE_PATH) {
        throw Error(`Missing file path for either the base or head ref (target) branch "package.json" files.` +
            `\nBASE_BRANCH_FILE_PATH: ${BASE_BRANCH_FILE_PATH ?? 'missing'}` +
            `\nHEAD_REF_FILE_PATH: ${HEAD_REF_FILE_PATH ?? 'missing'}`);
    }

    const baseVersion = JSON.parse(fs.readFileSync(BASE_BRANCH_FILE_PATH).toString()).version;
    const targetVersion = JSON.parse(fs.readFileSync(HEAD_REF_FILE_PATH).toString()).version;

    if (![baseVersion, targetVersion].every(v => SEMANTIC_VERSION_REGEXP.test(v))) {
        throw Error(`Versions must match the semantic version specification WITHOUT beta/alpha versions.` +
            `\nIt must match a format of "x.x.x"`);
    }

    if (!baseVersion || !targetVersion) {
        throw Error(`There was an issue reading one of the versions from a "package.json" file.` +
            `\nBase Version: ${baseVersion ?? 'missing'}` +
            `\nTarget version: ${targetVersion ?? 'missing'}`);
    }

    if (semverCompare(baseVersion, targetVersion) !== -1) {
        throw Error(`The target version ${targetVersion} is not greater than the base version of ${baseVersion}.` +
            `\nPlease increase the target version with a patch, minor, or major semantic version change.`);
    }

    console.log(`Success: Target version ${targetVersion} is greater than the base version of ${baseVersion}.`);
}

main();