// Shadow map: a depth-only framebuffer built with rlgl, wrapped as a RenderTexture so Begin/EndTextureMode can draw to it
#include "shadowmap.h"
#include "rlgl.h"
#include <stddef.h>

RenderTexture2D LoadShadowMap(int size)
{
    RenderTexture2D map = { 0 };
    map.id = rlLoadFramebuffer();
    if (map.id == 0) return map;

    // A colour texture is attached too: it keeps every driver happy, and nothing reads it
    map.texture.id = rlLoadTexture(NULL, size, size, RL_PIXELFORMAT_UNCOMPRESSED_R8G8B8A8, 1);
    map.texture.width = size;
    map.texture.height = size;
    map.texture.mipmaps = 1;
    map.texture.format = PIXELFORMAT_UNCOMPRESSED_R8G8B8A8;

    // The depth is a texture (not a renderbuffer), because the lit shader has to sample it
    map.depth.id = rlLoadTextureDepth(size, size, false);
    map.depth.width = size;
    map.depth.height = size;
    map.depth.mipmaps = 1;
    map.depth.format = 19;      // Not a colour format; only the id matters to the shader

    rlEnableFramebuffer(map.id);
    rlFramebufferAttach(map.id, map.texture.id, RL_ATTACHMENT_COLOR_CHANNEL0, RL_ATTACHMENT_TEXTURE2D, 0);
    rlFramebufferAttach(map.id, map.depth.id, RL_ATTACHMENT_DEPTH, RL_ATTACHMENT_TEXTURE2D, 0);
    bool complete = rlFramebufferComplete(map.id);
    rlDisableFramebuffer();

    if (!complete) { TraceLog(LOG_WARNING, "SHADOWMAP: framebuffer is not complete"); UnloadShadowMap(map); return (RenderTexture2D){ 0 }; }
    return map;
}

void UnloadShadowMap(RenderTexture2D map)
{
    rlUnloadTexture(map.texture.id);
    rlUnloadFramebuffer(map.id);        // Also deletes the attached depth texture
}
