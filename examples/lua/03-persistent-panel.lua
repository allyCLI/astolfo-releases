-- Controls appear below the editor. This example needs API 1.0.24+.
local circle = Drawing.new('Circle')
local square = Drawing.new('Square')

UI.AddTab('Example', function(tab)
    local section = tab:Section('Marker', 'Left', {'Main', 'Color'})
    if section.page == 0 then
        section:Toggle('demo_enabled', 'Show marker', true)
        section:SliderInt('demo_radius', 'Radius', 5, 100, 24)
        section:Combo('demo_shape', 'Shape', {'Circle', 'Square'}, 0)
        section:SliderFloat('demo_thickness', 'Thickness', 1, 8, 2)
        section:Button('Save settings', function()
            local ok, message = pcall(UI.SaveConfig, 'marker')
            if ok then print('Settings saved') else warn(message) end
        end)
        section:Button('Load settings', function()
            local ok, message = pcall(UI.LoadConfig, 'marker')
            if ok then print('Settings loaded') else warn(message) end
        end)
    else
        section:ColorPicker('demo_color', 193 / 255, 154 / 255, 164 / 255, 1)
    end
end)

astolfo.on_frame(function()
    local enabled = UI.GetValue('demo_enabled')
    local radius = UI.GetValue('demo_radius') or 24
    local color = UI.GetValue('demo_color') or {193 / 255, 154 / 255, 164 / 255, 1}
    local position = getmousepos()
    circle.Visible = enabled and UI.GetValue('demo_shape') == 0
    square.Visible = enabled and UI.GetValue('demo_shape') == 1
    for _, drawing in ipairs({circle, square}) do
        drawing.Color = Color3.new(color[1], color[2], color[3])
        drawing.Transparency = color[4]
        drawing.Thickness = UI.GetValue('demo_thickness') or 2
    end
    circle.Position = position
    circle.Radius = radius
    square.Position = position - Vector2.new(radius, radius)
    square.Size = Vector2.new(radius * 2, radius * 2)
    square.Corner = 6
end)
