-- Native VM example. Requires an attached, ready Roblox session.
print("Native Lua:", _VERSION)
assert(game ~= nil, "Game session is not ready")
local players = game:GetService("Players")
assert(players ~= nil, "Players service is not ready")
local roster = players:GetPlayers()
print("Players:", #roster)
for i = 1, math.min(#roster, 8) do
    print(i, roster[i].Name)
end
local ok, message = pcall(function()
    error("controlled native example error")
end)
assert(not ok, "pcall did not catch the error")
print("Caught error:", message)
