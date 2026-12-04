-- Tools > Scripts: paste this script and press Run. Stop removes the HUD.
local text = Drawing.new('Text')
text.Position = Vector2.new(24, 100)
text.Color = Color3.fromRGB(193, 154, 164)
text.FontSize = 16
text.Outline = true
text.Visible = true

game:GetService('RunService').Heartbeat:Connect(function()
    local stats = astolfo.stats()
    local profile = astolfo.profile()
    text.Text = string.format('%.0f FPS | Lua %.2f ms | %.0f KiB',
        stats.fps, profile.last_ms or 0, (profile.lua_bytes or 0) / 1024)
end)
