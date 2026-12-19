const ts = require(require.resolve("typescript", { paths: [process.cwd()] }));

const config = ts.readConfigFile("tsconfig.app.json", ts.sys.readFile);
const host = {
  getCurrentDirectory: ts.sys.getCurrentDirectory,
  getCanonicalFileName: (file) => file,
  getNewLine: () => ts.sys.newLine,
};

function report(diagnostics) {
  if (diagnostics.length) {
    console.error(ts.formatDiagnosticsWithColorAndContext(diagnostics, host));
    process.exitCode = 1;
  }
}

if (config.error) {
  report([config.error]);
} else {
  const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, ".");
  const inScope = (file) =>
    /(?:^|\/)src\/features\/.*\.tsx?$/.test(file.replaceAll("\\", "/")) &&
    !/\.(?:test|spec)\.tsx?$/.test(file);
  const program = ts.createProgram(parsed.fileNames.filter(inScope), parsed.options);
  report([
    ...parsed.errors,
    ...ts.getPreEmitDiagnostics(program).filter(
      (diagnostic) => !diagnostic.file || inScope(diagnostic.file.fileName),
    ),
  ]);
}
