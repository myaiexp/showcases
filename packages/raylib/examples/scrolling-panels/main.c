// Scrolling panels: a file browser with nested, inertial scroll regions clipped through rlScissor
#include "raylib.h"
#include "raymath.h"
#include "data.h"
#include "ui.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define BG (Color){ 20, 22, 30, 255 }
#define PANEL (Color){ 28, 31, 42, 255 }
#define ACCENT (Color){ 90, 140, 255, 255 }

enum { SIDEBAR, PAGE, STRIP, DETAILS, NOTES, SCROLLER_COUNT };      // Later entries are nested inside earlier ones

static Scroller sc[SCROLLER_COUNT];
static bool preview = false;
static int selected = 2, tree = 2, hover = -1;
static float S = 1.0f;                  // UI scale: cards draw bigger
static Vector2 pointer = { 400, 225 };  // The mouse, or the autopilot's fake one
static int dragging = -1;
static float dragTravel = 0;
static Rectangle sidebarRect, pageRect, detailsRect;

static Color Mix(Color a, Color b, float t) { return ColorLerp(a, b, t); }

static void DrawFileIcon(Rectangle r, Color c, bool folder)
{
    DrawRectangleRounded(r, 0.3f, 6, c);
    if (folder) DrawRectangleRounded((Rectangle){ r.x, r.y - r.height*0.12f, r.width*0.45f, r.height*0.3f }, 0.4f, 4, c);
    else DrawRectangle((int)(r.x + r.width*0.25f), (int)(r.y + r.height*0.3f), (int)(r.width*0.5f), (int)fmaxf(2, r.height*0.1f), Fade(BG, 0.6f));
}

static void DrawSidebar(void)
{
    Scroller *s = &sc[SIDEBAR];
    float rowH = 26*S;
    s->content.y = TREE_COUNT*rowH + 8;
    DrawRectangleRec(sidebarRect, PANEL);
    ClipPush(s->view);
    for (int i = 0; i < TREE_COUNT; i++)
    {
        Rectangle row = { s->view.x, s->view.y + 4 + i*rowH - s->offset.y, s->view.width, rowH };
        if (row.y > s->view.y + s->view.height || row.y + rowH < s->view.y) continue;
        bool over = CheckCollisionPointRec(pointer, row) && CheckCollisionPointRec(pointer, s->view);
        if (i == tree) DrawRectangleRec(row, Fade(ACCENT, 0.35f));
        else if (over && dragging < 0) DrawRectangleRec(row, Fade(WHITE, 0.07f));
        DrawFileIcon((Rectangle){ row.x + 10 + treeDepth[i]*14*S, row.y + rowH*0.28f, 14*S, 11*S }, (Color){ 245, 190, 70, 255 }, true);
        DrawText(treeNames[i], (int)(row.x + 32*S + treeDepth[i]*14*S), (int)(row.y + rowH*0.2f), (int)(16*S), (i == tree)? WHITE : LIGHTGRAY);
    }
    ClipPop();
    ScrollerBars(s);
}

static void DrawPage(void)
{
    Scroller *s = &sc[PAGE], *strip = &sc[STRIP];
    float rowH = 30*S, cardW = 120*S, cardH = 84*S, top = 8, stripTop = top + 26*S, listTop = stripTop + cardH + 30*S;
    s->content.y = listTop + FILE_COUNT*rowH + 8;
    float y0 = pageRect.y - s->offset.y;
    DrawRectangleRec(pageRect, PANEL);
    ClipPush(pageRect);
        DrawText("Recent", (int)pageRect.x + 12, (int)(y0 + top), (int)(16*S), (Color){ 150, 220, 255, 255 });

        // The nested horizontal strip: its own clip inside the page's clip
        strip->view = (Rectangle){ pageRect.x + 8, y0 + stripTop, pageRect.width - 16, cardH + 8 };
        strip->content.x = 20 + 16*(cardW + 10*S);
        ClipPush(strip->view);
        for (int i = 0; i < 16; i++)
        {
            Rectangle card = { strip->view.x + 4 + i*(cardW + 10*S) - strip->offset.x, strip->view.y + 2, cardW, cardH };
            if (card.x > strip->view.x + strip->view.width || card.x + cardW < strip->view.x) continue;
            Entry *e = &files[(i*7)%FILE_COUNT];
            DrawRectangleRounded(card, 0.12f, 6, Mix(BG, e->color, 0.22f));
            DrawFileIcon((Rectangle){ card.x + 12*S, card.y + 16*S, 34*S, 28*S }, e->color, e->sizeKb == 0);
            DrawText(e->name, (int)(card.x + 10*S), (int)(card.y + cardH - 24*S), (int)(14*S), WHITE);
        }
        ClipPop();
        ScrollerBars(strip);

        DrawText(TextFormat("%d items", FILE_COUNT), (int)pageRect.x + 12, (int)(y0 + listTop - 22*S), (int)(14*S), GRAY);
        hover = -1;
        for (int i = 0; i < FILE_COUNT; i++)
        {
            Rectangle row = { pageRect.x, y0 + listTop + i*rowH, pageRect.width, rowH };
            if (row.y > pageRect.y + pageRect.height || row.y + rowH < pageRect.y) continue;
            bool over = CheckCollisionPointRec(pointer, row) && CheckCollisionPointRec(pointer, pageRect);
            if (over) hover = i;
            if (i == selected) DrawRectangleRec(row, Fade(ACCENT, 0.35f));
            else if (over && dragging < 0) DrawRectangleRec(row, Fade(WHITE, 0.07f));
            else if (i%2) DrawRectangleRec(row, Fade(WHITE, 0.025f));
            DrawFileIcon((Rectangle){ row.x + 12, row.y + rowH*0.25f, 18*S, 14*S }, files[i].color, files[i].sizeKb == 0);
            DrawText(files[i].name, (int)(row.x + 40*S), (int)(row.y + rowH*0.24f), (int)(16*S), WHITE);
            if (pageRect.width > 340*S)
            {
                DrawText(SizeText(files[i].sizeKb), (int)(row.x + row.width - 150*S), (int)(row.y + rowH*0.24f), (int)(16*S), LIGHTGRAY);
                DrawText(TextFormat("%dd ago", files[i].day), (int)(row.x + row.width - 70*S), (int)(row.y + rowH*0.24f), (int)(16*S), GRAY);
            }
        }
    ClipPop();
    ScrollerBars(s);
}

static void DrawDetails(void)
{
    Scroller *s = &sc[DETAILS], *notes = &sc[NOTES];
    Entry *e = &files[selected];
    float y0 = detailsRect.y - s->offset.y, x = detailsRect.x + 12;
    DrawRectangleRec(detailsRect, PANEL);
    ClipPush(detailsRect);
        DrawFileIcon((Rectangle){ x, y0 + 22, 44, 34 }, e->color, e->sizeKb == 0);
        DrawText(e->name, (int)x + 56, (int)y0 + 16, 18, WHITE);
        DrawText(e->kind, (int)x + 56, (int)y0 + 40, 16, GRAY);
        const char *labels[4] = { "Size", "Modified", "Where", "Shared" };
        const char *values[4] = { SizeText(e->sizeKb), TextFormat("%d days ago", e->day), treeNames[tree], (selected%3)? "No" : "Team" };
        for (int i = 0; i < 4; i++)
        {
            DrawText(labels[i], (int)x, (int)y0 + 76 + i*24, 16, GRAY);
            DrawText(values[i], (int)x + 90, (int)y0 + 76 + i*24, 16, LIGHTGRAY);
        }
        DrawText("Notes", (int)x, (int)y0 + 184, 16, (Color){ 150, 220, 255, 255 });

        // A scroller inside a scroller: the notes box clips to the overlap with the panel's clip
        notes->view = (Rectangle){ x - 4, y0 + 206, detailsRect.width - 16, 110 };
        notes->content.y = NOTE_COUNT*22 + 8;
        DrawRectangleRec(notes->view, BG);
        ClipPush(notes->view);
        for (int i = 0; i < NOTE_COUNT; i++)
        {
            float y = notes->view.y + 4 + i*22 - notes->offset.y;
            if (y > notes->view.y + notes->view.height || y + 22 < notes->view.y) continue;
            DrawText(NoteLine(i + selected), (int)x + 2, (int)y, 14, LIGHTGRAY);
        }
        ClipPop();
        DrawRectangleLinesEx(notes->view, 1, (Color){ 70, 76, 100, 255 });
        ScrollerBars(notes);

        DrawText("History", (int)x, (int)y0 + 332, 16, (Color){ 150, 220, 255, 255 });
        for (int i = 0; i < HISTORY_COUNT; i++)
        {
            DrawCircle((int)x + 6, (int)y0 + 366 + i*24, 4, Mix(ACCENT, e->color, (i%4)/4.0f));
            DrawText(HistoryLine(i), (int)x + 20, (int)y0 + 358 + i*24, 14, LIGHTGRAY);
        }
        s->content.y = 358 + HISTORY_COUNT*24 + 10;
    ClipPop();
    ScrollerBars(s);
}

// Wheel impulses go to the innermost region under the pointer that can still move that way, else outwards
static void Wheel(Vector2 wheel)
{
    for (int i = SCROLLER_COUNT - 1; i >= 0; i--)
    {
        Scroller *s = &sc[i];
        if (i == DETAILS && !CheckCollisionPointRec(pointer, detailsRect)) continue;
        if (!CheckCollisionPointRec(pointer, s->view)) continue;
        float amount = s->horizontal? wheel.x : wheel.y;
        if (amount != 0 && ScrollerCanMove(s, -amount)) { ScrollerPush(s, -amount*520); return; }
    }
}

static void Drag(void)
{
    if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT))
    {
        dragging = -1; dragTravel = 0;
        for (int i = SCROLLER_COUNT - 1; i >= 0 && dragging < 0; i--)
            if (CheckCollisionPointRec(pointer, sc[i].view) && ScrollerLimit(&sc[i]).x + ScrollerLimit(&sc[i]).y > 0) dragging = i;
    }
    if (dragging >= 0 && IsMouseButtonDown(MOUSE_BUTTON_LEFT))
    {
        Vector2 d = GetMouseDelta();
        Scroller *s = &sc[dragging];
        float move = s->horizontal? -d.x : -d.y, max = s->horizontal? ScrollerLimit(s).x : ScrollerLimit(s).y;
        float *pos = s->horizontal? &s->offset.x : &s->offset.y, *vel = s->horizontal? &s->velocity.x : &s->velocity.y;
        bool outside = (*pos < 0 && move < 0) || (*pos > max && move > 0);
        *pos += outside? move*0.35f : move;          // Resistance past the ends
        *vel = Lerp(*vel, move/fmaxf(GetFrameTime(), 0.001f), 0.5f);
        dragTravel += fabsf(d.x) + fabsf(d.y);
    }
    if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT))
    {
        if (dragTravel < 5 && dragging >= 0)
        {
            if (dragging == SIDEBAR) for (int i = 0; i < TREE_COUNT; i++) { if (CheckCollisionPointRec(pointer, (Rectangle){ sc[SIDEBAR].view.x, sc[SIDEBAR].view.y + 4 + i*26*S - sc[SIDEBAR].offset.y, sc[SIDEBAR].view.width, 26*S })) tree = i; }
            else if (hover >= 0) selected = hover;
        }
        dragging = -1;
    }
}

// The cards' autopilot: a fake pointer visits each region and flicks it, back and forth
static void Autopilot(float t)
{
    int phase = ((int)(t/1.1f))%6;
    Vector2 spots[6] = { { 520, 190 }, { 520, 190 }, { 520, 120 }, { 100, 250 }, { 520, 330 }, { 100, 150 } };
    pointer = Vector2Lerp(pointer, spots[phase], 0.12f);
    static int last = -1;
    if (phase != last)
    {
        last = phase;
        int target = (phase == 2)? STRIP : (phase == 3 || phase == 5)? SIDEBAR : PAGE;
        float dir = (sc[target].offset.x + sc[target].offset.y > 60)? -1.0f : 1.0f;
        ScrollerPush(&sc[target], dir*(target == PAGE? 1500.0f : 1100.0f));
    }
}

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 0.05f);
    if (preview) Autopilot((float)GetTime());
    else
    {
        pointer = GetMousePosition();
        Vector2 wheel = GetMouseWheelMoveV();
        if (IsKeyDown(KEY_LEFT_SHIFT) || IsKeyDown(KEY_RIGHT_SHIFT)) wheel = (Vector2){ wheel.y, 0 };
        if (wheel.x != 0 || wheel.y != 0) Wheel(wheel);
        Drag();
    }
    sc[SIDEBAR].view = sidebarRect;
    sc[PAGE].view = pageRect;
    sc[DETAILS].view = detailsRect;
    for (int i = 0; i < SCROLLER_COUNT; i++) ScrollerStep(&sc[i], dt, dragging == i);

    BeginDrawing();
        ClearBackground(BG);
        DrawSidebar();
        DrawPage();
        if (!preview) DrawDetails();
        if (preview) { DrawCircleV(pointer, 12, Fade(WHITE, 0.85f)); DrawCircleLinesV(pointer, 18, WHITE); }
        else
        {
            DrawRectangle(0, 0, SCREEN_WIDTH, 34, (Color){ 12, 14, 20, 255 });
            DrawText("Wheel or drag to scroll (Shift+wheel: strip)  |  Click to select  |  edges are elastic", 12, 9, 16, LIGHTGRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: scrolling panels");
    GenerateData();
    S = preview? 1.7f : 1.0f;
    float top = preview? 0 : 36;
    sidebarRect = (Rectangle){ 0, top, preview? 210.0f : 160.0f, SCREEN_HEIGHT - top };
    pageRect = (Rectangle){ sidebarRect.width + 2, top, (preview? SCREEN_WIDTH : 400.0f) - sidebarRect.width - 2, SCREEN_HEIGHT - top };
    detailsRect = (Rectangle){ pageRect.x + pageRect.width + 2, top, SCREEN_WIDTH - pageRect.x - pageRect.width - 2, SCREEN_HEIGHT - top };
    sc[STRIP].horizontal = true;
#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif
    CloseWindow();
    return 0;
}
