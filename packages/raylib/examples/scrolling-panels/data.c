// Made-up folders, files and notes for the browser to scroll through
#include "data.h"
#include <stdio.h>

Entry files[FILE_COUNT];

const char *treeNames[TREE_COUNT] = {
    "Home", "Desktop", "Documents", "Reports", "2024", "2025", "Letters", "Downloads", "Pictures", "Holiday",
    "Screenshots", "Wallpapers", "Music", "Albums", "Podcasts", "Projects", "engine", "tools", "website", "assets",
    "textures", "sounds", "models", "Videos", "Clips", "Archive", "Backups", "Old laptop", "Phone", "Cloud",
    "Shared", "Team", "Design", "Invoices", "Trash", "Misc",
};
int treeDepth[TREE_COUNT] = { 0, 1, 1, 2, 3, 3, 2, 1, 1, 2, 2, 2, 1, 2, 2, 1, 2, 2, 2, 3, 4, 4, 4, 1, 2, 1, 2, 3, 2, 1, 2, 3, 3, 2, 1, 1 };

static const char *stems[] = { "report", "holiday", "budget", "notes", "sunset", "mixdown", "icon", "scene", "invoice", "backup", "draft", "photo", "levels", "theme", "readme", "export" };
static const struct { const char *ext, *kind; Color color; } kinds[] = {
    { "", "Folder", { 245, 190, 70, 255 } }, { ".png", "Image", { 100, 200, 140, 255 } }, { ".txt", "Text", { 180, 190, 210, 255 } },
    { ".c", "Source", { 110, 160, 255, 255 } }, { ".zip", "Archive", { 220, 120, 120, 255 } }, { ".wav", "Audio", { 200, 140, 240, 255 } },
};

void GenerateData(void)
{
    unsigned int h = 12345;
    for (int i = 0; i < FILE_COUNT; i++)
    {
        h = h*1103515245u + 12345u;
        int k = (i < 8)? 0 : 1 + (int)((h >> 16)%5);
        snprintf(files[i].name, sizeof files[i].name, "%s-%02d%s", stems[(h >> 8)%16], (int)((h >> 20)%90) + 1, kinds[k].ext);
        files[i].kind = kinds[k].kind;
        files[i].color = kinds[k].color;
        files[i].sizeKb = (k == 0)? 0 : 1 + (int)((h >> 12)%(k == 4? 90000 : 3000));
        files[i].day = (int)((h >> 5)%400);
    }
}

const char *SizeText(int kb)
{
    if (kb == 0) return "--";
    if (kb >= 1024) return TextFormat("%.1f MB", kb/1024.0f);
    return TextFormat("%d KB", kb);
}

const char *NoteLine(int i)
{
    static const char *lines[] = {
        "Check the colours on a dark screen", "Ask about the licence for this one", "Rename before sending to the team",
        "Compare with last month's version", "Looks fine after the resize", "Needs a second pass for the shadows",
        "Keep a copy on the old drive", "Do not delete: still referenced",
    };
    return TextFormat("%d. %s", i + 1, lines[(i*5 + 3)%8]);
}

const char *HistoryLine(int i)
{
    static const char *lines[] = { "Opened", "Renamed", "Moved to Archive", "Copied to Backups", "Edited", "Shared with Team" };
    return TextFormat("%dd ago   %s", i*3 + 1, lines[(i*7)%6]);
}
