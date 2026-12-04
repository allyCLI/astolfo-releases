-- Native VM smoke. Run twice as separate Run actions.
-- Creates two local anchored parts per run; Stop does not remove them.
-- Requires creator/SetParent configuration matching the Roblox client build.
assert(workspace ~= nil, "Workspace is not ready")
for i = 1, 2 do
    local part = Instance.new("Part")
    assert(part ~= nil, "Part creation failed at iteration " .. i)
    part.Anchored = true
    part.Size = Vector3.new(3, 1, 3)
    part.Position = Vector3.new(i * 5, 10, 0)
    part.Parent = workspace
    print("Created Part", i, tostring(part))
end
