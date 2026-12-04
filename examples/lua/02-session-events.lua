-- Logs changes in the sampled player roster to the Scripts console.
local players = game:GetService('Players')
local watchers = {}

local function watch(player)
    watchers[player] = {
        player.CharacterAdded:Connect(function()
            print('Character spawned:', player.Name)
        end),
        player.CharacterRemoving:Connect(function()
            print('Character removed:', player.Name)
        end),
    }
end

for _, player in ipairs(players:GetPlayers()) do watch(player) end
players.PlayerAdded:Connect(function(player)
    print('Joined:', player.Name)
    watch(player)
end)
players.PlayerRemoving:Connect(function(player)
    print('Left:', player.Name)
    for _, connection in ipairs(watchers[player] or {}) do connection:Disconnect() end
    watchers[player] = nil
end)

local input = game:GetService('UserInputService')
input.InputBegan:Connect(function(key)
    if key.KeyCode == Enum.KeyCode.F6 then
        print('F6 pressed. Sampled players:', #players:GetPlayers())
    end
end)
print('Watching session. F6 prints the sampled player count.')
