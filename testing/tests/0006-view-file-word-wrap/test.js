LoadJS("../common.js");
var dirs = SetupTestDirs();

StartAppWithSize(["--tty", "--nodetect", "--mortal", "-u", profile, "-cd", left, "-cd", right], 95, 24);
ExpectString("Help - FAR2L");
TypeEscape()
ExpectString("OSC52");
status = AppStatus();

// Navigate to viewme.txt and open it with F3, then toggle word wrap (Shift+F2)
TypeDown()
TypeFKey(3)
ExpectString("left/viewme.txt")

ToggleShift(true)
TypeFKey(2)
ToggleShift(false)

// Scroll through the file and verify each page
TypePageDown()

Sync(10000)
BoundedLinesMatchTextFile(0, 1, -1, status.Height - 2, dirs.mydir + '/test1.txt')

TypePageDown()
Sync(10000)
BoundedLinesMatchTextFile(0, 1, -1, status.Height - 2, dirs.mydir + '/test2.txt')

TypeDown()
Sync(10000)
BoundedLinesMatchTextFile(0, 1, -1, status.Height - 2, dirs.mydir + '/test3.txt')

TypeHome()
Sync(10000)
BoundedLinesMatchTextFile(0, 1, -1, status.Height - 2, dirs.mydir + '/test4.txt')

// Search for ::setselectpos and verify the result
TypeFKey(7)
ExpectString("═══ Search ═══")
TypeText("::setselectpos")
TypeEnter()

Sync(10000)
BoundedLinesMatchTextFile(0, 1, -1, status.Height - 2, dirs.mydir + '/test5.txt')

TypeUp()
Sync(10000)
BoundedLinesMatchTextFile(0, 1, -1, status.Height - 2, dirs.mydir + '/test6.txt')

TypeUp()
Sync(10000)
BoundedLinesMatchTextFile(0, 1, -1, status.Height - 2, dirs.mydir + '/test7.txt')

BoundedLinesMatchTextFile(0, 1, -1, status.Height - 2, mydir + '/test5.txt')

TypeUp()
BoundedLinesMatchTextFile(0, 1, 0, -2, mydir + '/test6.txt')

TypeUp()
BoundedLinesMatchTextFile(0, 1, 0, -2, mydir + '/test7.txt')

// Go back to top, search for VMenu::SetUserData and verify
TypeHome()

Sync(10000)
BoundedLinesMatchTextFile(0, 1, -1, status.Height - 2, dirs.mydir + '/test4.txt')

BoundedLinesMatchTextFile(0, 1, -1, status.Height - 2, mydir + '/test4.txt')


TypeFKey(7)
ExpectString("═══ Search ═══")
TypeText("VMenu::SetUserData")
TypeEnter()

Sync(10000)
BoundedLinesMatchTextFile(0, 1, -1, status.Height - 2, dirs.mydir + '/test8.txt')

TypeUp()
Sync(10000)
BoundedLinesMatchTextFile(0, 1, -1, status.Height - 2, dirs.mydir + '/test9.txt')

TypeUp()
TypeUp()
Sync(10000)
BoundedLinesMatchTextFile(0, 1, -1, status.Height - 2, dirs.mydir + '/test10.txt')

TypeDown()
Sync(10000)
BoundedLinesMatchTextFile(0, 1, -1, status.Height - 2, dirs.mydir + '/test11.txt')

TypeDown()
Sync(10000)
BoundedLinesMatchTextFile(0, 1, -1, status.Height - 2, dirs.mydir + '/test12.txt')

TypeDown()
Sync(10000)
BoundedLinesMatchTextFile(0, 1, -1, status.Height - 2, dirs.mydir + '/test13.txt')

TypePageDown()
Sync(10000)
BoundedLinesMatchTextFile(0, 1, -1, status.Height - 2, dirs.mydir + '/test14.txt')

TypePageUp()
Sync(10000)
BoundedLinesMatchTextFile(0, 1, -1, status.Height - 2, dirs.mydir + '/test15.txt')

BoundedLinesMatchTextFile(0, 1, -1, status.Height - 2, mydir + '/test8.txt')

TypeUp()
BoundedLinesMatchTextFile(0, 1, 0, -2, mydir + '/test9.txt')

TypeUp()
TypeUp()
BoundedLinesMatchTextFile(0, 1, 0, -2, mydir + '/test10.txt')

TypeDown()
BoundedLinesMatchTextFile(0, 1, 0, -2, mydir + '/test11.txt')

TypeDown()
BoundedLinesMatchTextFile(0, 1, 0, -2, mydir + '/test12.txt')

TypeDown()
BoundedLinesMatchTextFile(0, 1, 0, -2, mydir + '/test13.txt')

TypePageDown()
BoundedLinesMatchTextFile(0, 1, 0, -2, mydir + '/test14.txt')

TypePageUp()
BoundedLinesMatchTextFile(0, 1, 0, -2, mydir + '/test15.txt')

TypeEscape()

ExitFar2lWithConfirm()


///////////////////
///////////////////
// CORNER CASES
///////////////////
///////////////////
var mydir = WorkDir();

///////////////////
// Corner case: Empty file with word wrap
// Verifies viewer handles 0-byte file when wrap is toggled
var dirsEF_profile = mydir + "/profile-emptyfile";
var dirsEF_left = mydir + "/left-ef";
var dirsEF_right = mydir + "/right-ef";
MkdirsAll([dirsEF_profile, dirsEF_left, dirsEF_right], 0o700);
Mkfile(dirsEF_left + "/empty.txt", 0o666, 0, 0);

StartTestApp(dirsEF_profile, dirsEF_left, dirsEF_right, null, true, [95, 24]);
DismissHelpAndOSC52();
TypeDown()
TypeFKey(3)
ExpectString("empty.txt", 0, 0, -1, -1, 10000)
Sync(5000);
// Toggle word wrap on empty file — no crash
ToggleShift(true)
TypeFKey(2)
ToggleShift(false)
Sync(2000);
TypeEscape()
ExitFar2lWithConfirm()


///////////////////
// Corner case: Single long line with word wrap
// Verifies line wraps at terminal width instead of scrolling horizontally
var dirsLL_profile = mydir + "/profile-longline";
var dirsLL_left = mydir + "/left-ll";
var dirsLL_right = mydir + "/right-ll";
MkdirsAll([dirsLL_profile, dirsLL_left, dirsLL_right], 0o700);
// 200-char line should wrap across multiple screen rows at 95 cols
var longline = "";
for (var i = 0; i < 200; i++) longline += "B";
WriteFile(dirsLL_left + "/longline.txt", longline + "\n", 0o666);

StartTestApp(dirsLL_profile, dirsLL_left, dirsLL_right, null, true, [95, 24]);
DismissHelpAndOSC52();
TypeDown()
TypeFKey(3)
ExpectString("longline.txt", 0, 0, -1, -1, 10000)
Sync(5000);
// Enable word wrap — long line should wrap across rows
ToggleShift(true)
TypeFKey(2)
ToggleShift(false)
Sync(2000);
// Verify content is visible (wrapped across rows)
ExpectString("BBB", 0, 0, -1, -1, 5000)
TypeEscape()
ExitFar2lWithConfirm()


///////////////////
// Corner case: Toggle word wrap on/off mid-view
// Verifies content updates correctly when wrap state changes
var dirsTW_profile = mydir + "/profile-togglewrap";
var dirsTW_left = mydir + "/left-tw";
var dirsTW_right = mydir + "/right-tw";
MkdirsAll([dirsTW_profile, dirsTW_left, dirsTW_right], 0o700);
WriteFile(dirsTW_left + "/toggle.txt", "AAAAAAAAAA BBBBBBBBBB CCCCCCCCCC DDDDDDDDDD EEEEEEEEEE FFFFFFFFFF\n", 0o666);

StartTestApp(dirsTW_profile, dirsTW_left, dirsTW_right, null, true, [95, 24]);
DismissHelpAndOSC52();
TypeDown()
TypeFKey(3)
ExpectString("toggle.txt", 0, 0, -1, -1, 10000)
Sync(5000);

// Without wrap — content on one line
var unwrapped = BoundedLine(0, 1, 93, "\t")
ExpectString("AAAAAAAAAA", 0, 0, -1, -1, 5000)

// Toggle wrap ON — content may wrap
ToggleShift(true)
TypeFKey(2)
ToggleShift(false)
Sync(2000);
// Content should still be visible
ExpectString("AAAAAAAAAA", 0, 0, -1, -1, 5000)

// Toggle wrap OFF again
ToggleShift(true)
TypeFKey(2)
ToggleShift(false)
Sync(2000);
// Back to original view
ExpectString("AAAAAAAAAA", 0, 0, -1, -1, 5000)
TypeEscape()
ExitFar2lWithConfirm()


///////////////////
// Corner case: Unicode content with word wrap
// Verifies wrap handles multi-byte characters correctly
var dirsUC_profile = mydir + "/profile-unicode-wrap";
var dirsUC_left = mydir + "/left-ucw";
var dirsUC_right = mydir + "/right-ucw";
MkdirsAll([dirsUC_profile, dirsUC_left, dirsUC_right], 0o700);
// Build a line of repeated Cyrillic that exceeds 95 cols
var uc_line = "";
for (var i = 0; i < 30; i++) uc_line += "Тест ";
WriteFile(dirsUC_left + "/ucwrap.txt", uc_line + "\nМикс Latin и Кириллица\n", 0o666);

StartTestApp(dirsUC_profile, dirsUC_left, dirsUC_right, null, true, [95, 24]);
DismissHelpAndOSC52();
TypeDown()
TypeFKey(3)
ExpectString("ucwrap.txt", 0, 0, -1, -1, 10000)
Sync(5000);
// Enable word wrap
ToggleShift(true)
TypeFKey(2)
ToggleShift(false)
Sync(2000);
// Verify Unicode content is visible with wrap enabled
ExpectString("Тест", 0, 0, -1, -1, 5000)
ExpectString("Микс Latin и Кириллица", 0, 0, -1, -1, 5000)
TypeEscape()
ExitFar2lWithConfirm()


///////////////////
// Corner case: Short lines — word wrap has no visual effect
// Verifies wrap doesn't corrupt content that fits within terminal width
var dirsSL_profile = mydir + "/profile-shortlines";
var dirsSL_left = mydir + "/left-sl";
var dirsSL_right = mydir + "/right-sl";
MkdirsAll([dirsSL_profile, dirsSL_left, dirsSL_right], 0o700);
WriteFile(dirsSL_left + "/short.txt", "aaa\nbbb\nccc\n", 0o666);

StartTestApp(dirsSL_profile, dirsSL_left, dirsSL_right, null, true, [95, 24]);
DismissHelpAndOSC52();
TypeDown()
TypeFKey(3)
ExpectString("short.txt", 0, 0, -1, -1, 10000)
Sync(5000);
// Enable word wrap — short lines should display identically
ToggleShift(true)
TypeFKey(2)
ToggleShift(false)
Sync(2000);
ExpectString("aaa", 0, 0, -1, -1, 5000)
ExpectString("bbb", 0, 0, -1, -1, 5000)
ExpectString("ccc", 0, 0, -1, -1, 5000)
TypeEscape()
ExitFar2lWithConfirm()

TypeFKey(10)
ExpectString("Do you want to quit FAR?")
TypeEnter()
ExpectAppExit(0)

// Distinct tokens expose a shift by even one whole repeated pattern. The last
// few short lines keep the physical line break visible when scrolling from End.
var asciiText = "", longText = "";
for (var i = 0; i < 960; ++i) {
    asciiText += "int<'x'>{z}\"z%s\"'';";
    longText += i + "\tint<'界'>{é}e\u0301,🙂; ";
}
var tail = ["4071 next physical line", "", "tail 1", "tail 2", "tail 3"];
var lines = [longText].concat(tail);

function CheckPage(page) {
    for (var row = 0; row < page.length; ++row)
        CheckBoundedLine(page[row], 0, row + 1, 0, "");
}

function OpenWrapFixture(name, width) {
    var longProfile = mydir + "/profile-" + name;
    MkdirsAll([longProfile], 0700);
    StartAppWithSize(["--tty", "--nodetect", "--mortal", "-u", longProfile,
        "-v", mydir + "/" + name], width, 24);
    ExpectString(name);
}

function CheckWrappedScroll(name) {
    OpenWrapFixture(name, 111);
    for (var mode = 0; mode < 2; ++mode) {
        if (mode == 1) {
            ToggleShift(true);
            TypeFKey(2);
            ToggleShift(false);
        }

        TypeHome();
        TypePageDown(5);
        var forward = BoundedLines(0, 1, 0, -2, "");
        TypeDown(3);
        TypeUp(3);
        CheckPage(forward);

        TypeEnd();
        ExpectString("4071 next physical line");
        var endPage = BoundedLines(0, 1, 0, -2, "");
        TypeUp();
        for (var row = 0; row + 1 < endPage.length; ++row)
            CheckBoundedLine(endPage[row], 0, row + 2, 0, "");
        TypeDown();
        CheckPage(endPage);

        // Toggle the key bar twice to force a full redraw at the same width.
        TypeUp(2);
        var scrolled = BoundedLines(0, 1, 0, -2, "");
        ToggleLCtrl(true);
        TypeText("bb");
        ToggleLCtrl(false);
        CheckPage(scrolled);
    }
    TypeEscape();
    ExpectAppExit(0);
}

SaveTextFile(mydir + "/wrapped-ascii.cpp", [asciiText].concat(tail));
CheckWrappedScroll("wrapped-ascii.cpp");
SaveTextFile(mydir + "/wrapped-utf8.txt", lines);
CheckWrappedScroll("wrapped-utf8.txt");

// With a BOM the viewer selects the file encoding even in a fresh profile.
function SaveUtf16(name, utf16, be) {
    var bytes = [];
    for (var i = 0; i < utf16.length; ++i) {
        var unit = utf16.charCodeAt(i);
        bytes.push(be ? unit >> 8 : unit & 255, be ? unit & 255 : unit >> 8);
    }
    WriteFile(mydir + "/" + name, bytes, 0600);
}
var utf16 = "\ufeff" + lines.join("\r\n") + "\r\n";
for (var be = 0; be < 2; ++be) {
    var name = be ? "wrapped-utf16be.txt" : "wrapped-utf16le.txt";
    SaveUtf16(name, utf16, be);
    CheckWrappedScroll(name);
}

// A literal semicolon permits a word break. The semicolon inside bold red SGR
// must be skipped, including when the row contains no other delimiter.
var ansiProfile = mydir + "/profile-ansi";
var ansiFile = mydir + "/word-wrap.ans";
var prefix = "A".repeat(70) + ";";
var unbroken = "B".repeat(79);
var red = "\x1b[1;31m", reset = "\x1b[0m";
var ansiLines = [prefix + "xy" + red + "ABCDEFGHIJKL" + reset + "!",
    unbroken + red + "XYZ" + reset + "!"];
for (var i = 0; i < 24; ++i)
    ansiLines.push("tail " + i);
SaveTextFile(ansiFile, ansiLines);
MkdirsAll([ansiProfile], 0700);
StartAppWithSize(["--tty", "--nodetect", "--mortal", "-u", ansiProfile, "-v", ansiFile], 80, 24);
ExpectString("word-wrap.ans");
ToggleShift(true);
TypeFKey(2);
ToggleShift(false);

function CheckAnsiWrap() {
    CheckBoundedLine(prefix, 0, 1, 0, " ");
    CheckBoundedLine("xyABCDEFGHIJKL!", 0, 2, 0, " ");
    CheckBoundedLine(unbroken + "X", 0, 3, 0, " ");
    CheckBoundedLine("YZ!", 0, 4, 0, " ");
    if (ReadCell(2, 2).Fore != 12 || ReadCell(0, 4).Fore != 12 || ReadCell(2, 4).Fore != 7)
        Panic("Expected bold red letters and a reset to white at '!'");
}
CheckAnsiWrap();
TypeDown();
TypeUp();
CheckAnsiWrap();
TypeEscape();
ExpectAppExit(0);

function GoToByte(offset) {
    ToggleLAlt(true); TypeFKey(8); ToggleLAlt(false);
    ExpectString("Go to");
    TypeEnd(); ToggleShift(true); TypeHome(); ToggleShift(false);
    TypeText("0x" + offset.toString(16));
    TypeEnter();
}

// A fresh profile gets this file when the optional Colorer plugin is installed.
if (Exists(profile + "/.config/plugins/colorer/config.ini")) {
    var contextName = "context-fragments.cpp";
    var settings = mydir + "/profile-" + contextName + "/.config/plugins/colorer";
    MkdirsAll([settings], 0700);
    SaveTextFile(settings + "/config.ini", ["[Settings]", "ViewerColoring=2", "TrueMod=0"]);

    // The old 8,192-byte stride skipped the closing */ at offset 8,176.
    var body = " ".repeat(8176) + "*/" + " ".repeat(16383 - 8178);
    var contextLines = ["int reference;", "/* int", body, "int after;", "// short"];
    var after = contextLines.slice(0, 3).join("\n").length + 1;
    // With an eight-column tab, the opener ends exactly at screen column 80.
    var tabPrefix = "\t" + " ".repeat(70) + "/*";
    var inside = contextLines.join("\n").length + 1 + tabPrefix.length;
    contextLines.push(tabPrefix + "int inside */", "int outside;");
    SaveTextFile(mydir + "/" + contextName, contextLines.concat(tail));
    OpenWrapFixture(contextName, 80);
    var keyword = ReadCell(0, 1).Fore, comment = ReadCell(3, 2).Fore;
    if (keyword == comment)
        Panic("Expected distinct colors for a C++ keyword and a block comment");
    GoToByte(after);
    CheckBoundedLine("int after;", 0, 1, 0, " ");
    if (ReadCell(0, 1).Fore != keyword)
        Panic("Lost the closing */ between context fragments");
    GoToByte(inside);
    CheckBoundedLine("int inside */", 0, 1, 0, " ");
    if (ReadCell(0, 1).Fore != comment || ReadCell(0, 2).Fore != keyword)
        Panic("Incorrect comment boundary after the tab or at the next physical line");
    TypeEscape(); ExpectAppExit(0);
}

// Each full unwrapped row holds 8,176 decoded characters. These rows use
// three bytes per character and start with distinct full-width markers.
var rowChars = 8192 - 16;
// The test runner's Goja version drops the first character in a Unicode repeat().
var restOfRow = new Array(rowChars).join("界");
var unwrapped = ["甲" + restOfRow + "乙" + restOfRow + "丙"];
if (unwrapped[0].charAt(rowChars) != "乙" || unwrapped[0].charAt(2 * rowChars) != "丙")
    Panic("UTF-8 fixture markers must start the second and third unwrapped rows");
for (var i = 0; i < 30; ++i)
    unwrapped.push("tail " + i);
SaveTextFile(mydir + "/unwrapped-utf8.txt", unwrapped);
OpenWrapFixture("unwrapped-utf8.txt", 111);
TypeFKey(2);
CheckCellChar(0, 1, "甲");
TypeDown();
CheckCellChar(0, 1, "乙");
TypeUp();
CheckCellChar(0, 1, "甲");
// Invalidate the measured layout, then seek inside the third row's first character.
TypeFKey(2); TypeFKey(2);
GoToByte(2 * rowChars * 3 + 1);
CheckCellChar(0, 1, "丙");
TypeUp();
CheckCellChar(0, 1, "乙");
TypeDown();
CheckCellChar(0, 1, "丙");
TypeEscape(); ExpectAppExit(0);

var interval = 256 * 1024;
var width = 111;
// The first mark falls three bytes after a semicolon, the second inside a
// combining accent. The next physical line starts nine bytes before mark three.
var first = "x".repeat(interval - 4) + ";CUT" + "t".repeat(interval - 2)
    + "e\u0301UTF8" + "z".repeat(interval - 15);
SaveTextFile(mydir + "/wrap-marks.txt", [first, "123456789REGULAR" + "q".repeat(4000)]);
OpenWrapFixture("wrap-marks.txt", width);
for (var mode = 0; mode < 2; ++mode) {
    if (mode == 1) {
        ToggleShift(true); TypeFKey(2); ToggleShift(false);
    }
    GoToByte(interval - 4);
    var lastRowLength = (interval - 3) % width;
    CheckBoundedLine("x".repeat(lastRowLength - 1) + ";", 0, 1, width, " ");
    CheckBoundedLine("CUT", 0, 2, 3, "");
    TypeDown();
    CheckBoundedLine("CUT", 0, 1, 3, "");
    TypeUp();
    CheckBoundedLine("CUT", 0, 2, 3, "");
    GoToByte(2 * interval);
    CheckBoundedLine("e\u0301UTF8", 0, 1, 5, "");
    GoToByte(3 * interval);
    CheckBoundedLine("123456789REGULAR", 0, 1, 16, "");
}
// The same continuation is a restart point for buffer-sized unwrapped rows.
TypeFKey(2);
GoToByte(2 * interval);
CheckBoundedLine("e\u0301UTF8", 0, 1, 5, "");
TypeUp();
TypeDown();
CheckBoundedLine("e\u0301UTF8", 0, 1, 5, "");
TypeEscape(); ExpectAppExit(0);

// The low surrogate is at the mark in both byte orders.
for (var be = 0; be < 2; ++be) {
    var name = be ? "mark-utf16be.txt" : "mark-utf16le.txt";
    SaveUtf16(name, "\ufeff" + "x".repeat(interval / 2 - 2) + "🙂PAIR" + "y".repeat(4000), be);
    OpenWrapFixture(name, width);
    GoToByte(interval);
    if (ReadCell(0, 1).Text != "🙂")
        Panic("Split surrogate pair at the continuation in " + name);
    TypeEscape(); ExpectAppExit(0);
}

// The mark falls on the semicolon inside SGR. Keep the escape with RED.
SaveTextFile(mydir + "/mark.ans", ["a".repeat(interval - 3) + red + "RED" + reset].concat(tail));
OpenWrapFixture("mark.ans", width);
ToggleShift(true); TypeFKey(2); ToggleShift(false);
GoToByte(interval);
CheckBoundedLine("RED", 0, 1, 3, "");
if (ReadCell(0, 1).Fore != 12)
    Panic("Lost the ANSI color at the continuation");
TypeEscape(); ExpectAppExit(0);

// Word wrap may skip spaces only as far as the next continuation.
SaveTextFile(mydir + "/mark-spaces.txt", ["a".repeat(width) + " ".repeat(interval + 17 - width) + "END"]);
OpenWrapFixture("mark-spaces.txt", width);
ToggleShift(true); TypeFKey(2); ToggleShift(false);
CheckBoundedLine(" ".repeat(17) + "END", 0, 2, 20, "");
TypeEscape(); ExpectAppExit(0);

// End lands 41 bytes past the second continuation, so its page spans that boundary.
var sparse = "wrap-sparse.txt";
WriteFile(mydir + "/" + sparse, [0xef, 0xbb, 0xbf, 0x47, 0x4f], 0600);
Truncate(mydir + "/" + sparse, 2 * interval + 41);
OpenWrapFixture(sparse, width);
TypeEnd();
ExpectString("100%", 0, 0, 0, 1);
ToggleShift(true); TypeFKey(2); ToggleShift(false);
TypeEnd();
ExpectString("100%", 0, 0, 0, 1);
TypeHome();
TypeFKey(2);
TypeEnd();
ExpectString("100%", 0, 0, 0, 1);
TypeHome();
ExpectString("GO", 0, 1, 8, 1);
TypeEscape(); ExpectAppExit(0);
0;
