# Справочник API

[← Lua API](index.md) · [Примеры](examples.md) · [Ограничения](limits.md)

## Native VM: текущий обычный Run

Этот раздел описывает регистрации `LuaVM`, `LuaBridge`, `LuaMem`, `LuaTypes` в текущем коде. Регистрация функции подтверждает её наличие, но не совместимость адресов с произвольным build Roblox. Старый worker API находится ниже и не является списком возможностей native VM.

### Выполнение и задачи

| Вызов | Поведение |
| --- | --- |
| `print(...)`, `warn(...)` | Консоль Scripts |
| `identifyexecutor()` | Идентификатор VM |
| `task.wait([seconds])`, `wait(...)` | Приостановка coroutine до шага клиентского планировщика |
| `task.spawn(fn, ...)`, `spawn(...)` | Запуск Lua-задачи |
| `task.defer(fn, ...)`, `task.delay(seconds, fn, ...)` | Отложенная задача |
| `task.cancel(handle)` | Отмена задачи VM; не прерывание кода Roblox |
| `RunService.Heartbeat`, `RenderStepped`, `Stepped` | Клиентские сигналы; `Connect(fn)`, `Once(fn)`, `Wait()` |
| `connection:Disconnect()` | Отключение подписки |
| `UserInputService.InputBegan`, `InputEnded` | Сигналы опрашиваемого ввода |
| `getmousepos()`, `isrbxactive()`, `iskeypressed(vk)` | Положение курсора, фокус Roblox и состояние клавиши |

Новый Run запрашивает отмену прошлого скрипта, дожидается освобождения VM и очищает прежние задачи/подписки перед заменой. Глобальное окружение может сохраняться. Stop запрашивает отмену Lua; выполнение кода движка не прерывается принудительно. Бюджет resume/шага Tick — 2 000 000 Lua-инструкций или 1 000 мс с проверкой через 1 000 инструкций. Синтаксические и runtime-ошибки отображаются в состоянии скрипта и консоли. Аргументы task.spawn/defer/delay сохраняют nil-позиции. Отмена кооперативная, а не безусловная гарантия прерывания любого Lua: non-yieldable C callbacks с перехватом hook-ошибок через pcall могут не уступать управление; см. [ограничения](limits.md).

### Объекты

`game` и `workspace` заполняются для подключённой игровой сессии. `game:GetService(name)` возвращает доступный сервис; RunService, UserInputService, TweenService и HttpService предоставлены клиентской VM, а не Roblox Luau.

| Вызов или поле | Поддержка |
| --- | --- |
| `Instance.new(className[, parent])` | Создание через build-specific creator; при ошибке возвращает nil и диагностирует причину |
| `instance.Name`, `ClassName`, `Parent` | Чтение общих полей; Name setter не реализован |
| `instance.Parent = other` / `nil` | Вызов engine SetParent с проверкой конфигурации; неудача вызывает Lua-ошибку |
| `GetChildren()`, `GetDescendants()` | Чтение иерархии; объекты могут устареть |
| `FindFirstChild(name)`, `FindFirstChildOfClass(class)`, `FindFirstChildWhichIsA(class)` | Поиск объектов |
| `WaitForChild(name[, timeout])` | Ожидание дочернего объекта через планировщик |
| `IsA(class)`, `GetFullName()`, `IsDescendantOf(other)` | Ограниченная классификация и иерархия |
| `Players:GetPlayers()`, `Players.LocalPlayer` | Игроки подключённого клиента |
| `GetAttribute(name)`, `SetAttribute(name, value)` | Чтение известных типов; SetAttribute хранит значение в локальной таблице моста |
| `GetPropertyChangedSignal(name)` | Сигнал VM по опрашиваемому свойству, не реальное engine-соединение |

У `Part` предусмотрена запись `Position`, `Size`, `Transparency`, `Anchored`, `Velocity` / `AssemblyLinearVelocity`, `CanCollide`, `Color` / `Color3`. Запись `CFrame` сейчас применяет **только позицию**, без поворота. Неизвестные свойства могут игнорироваться; наличие имени в Roblox API само по себе не означает поддержку.

У Humanoid предусмотрены записи `Health`, `MaxHealth`, `WalkSpeed`, `JumpPower`, `JumpHeight`; у Camera — `FieldOfView`. Любая запись зависит от актуальности указателя и конфигурации build.

Повторное создание Part проверено на клиенте **0.749.0.7491426**: два Run по два Part; Parent, Position и Anchored прочитаны обратно, зависания не наблюдалось. `Accessory` есть в карте создателей; проверенного готового аксессуара и `Humanoid:AddAccessory` нет. `Destroy` и `Clone` для Instance этим справочником не обещаются. Пример повторного создания: [05-native-parts.lua](../../examples/lua/05-native-parts.lua).

### Типы данных

| Тип | Основной зарегистрированный интерфейс |
| --- | --- |
| `Vector3` | `new(x,y,z)`, zero/one/xAxis/yAxis/zAxis; X/Y/Z, Magnitude, Unit; Dot/Cross/Lerp; арифметика |
| `Vector2` | `new(x,y)`; X/Y; арифметика |
| `Color3` | `new(r,g,b)`, `fromRGB(r,g,b)`, R/G/B, `ToRGB()` |
| `CFrame` | `new`, `Angles`, `fromEulerAnglesXYZ`, `lookAt`, `identity`; композиция и преобразование векторов |

Методы дополнительных типов из worker-раздела не следует переносить на native userdata. Ray, UDim, UDim2 и глобальный `typeof` здесь не заявлены.

### HTTP и утилиты

| Вызов | Результат |
| --- | --- |
| `request({Url=..., Method='GET', Headers={}, Body=''})` / `http_request(...)` | Таблица `Success`, `StatusCode`, `Body`, `StatusMessage`, `Headers` |
| `HttpGet(url)` | Тело успешного ответа; ошибка запроса вызывает Lua-ошибку |
| `HttpService:GetAsync(url)`, `RequestAsync(options)` | Обёртки native HTTP |
| `HttpService:JSONEncode(value)`, `JSONDecode(text)` | Неполная реализация для простых значений; не сериализатор таблиц/массивов |
| `bit32.band/bor/bxor/bnot` | Побитовые операции над 32-битными значениями |
| `bit32.lshift/rshift/arshift`, `lrotate/rrotate`, `extract/replace` | Сдвиги, циклические сдвиги, поля битов |

Полный JSON, `GenerateGUID`, Base64, `getfenv/setfenv` и API соединений из worker-раздела не объявляются возможностями native VM. TweenService зарегистрирован как заглушка: его методы не изменяют свойства.

### Низкоуровневая диагностика

`mem` содержит те же функции, что зарегистрированы глобально:

- Чтение: `rdq`, `rdd`, `rdw`, `rdb`, `rdf`, `rdcstr`, `rdstr`.
- Запись: `wrq`, `wrd`, `wrw`, `wrb`, `wrf`, `wrstr`, `wrcontent`.
- Мост вызова: `gatecall`, `gatescratch`; при незавершённом вызове повторное использование буфера запрещено.
- Адреса и отражение: `rbxbase`, `addrof`, `refname`, `refcreator`, `classdesc`, `scanptr`, `get_class`, `get_name`.

Это build-specific диагностический API, а не стабильные Roblox-объекты. Смещения и сигнатуры нельзя переносить между версиями без проверки.

`LuaScripts` регистрирует `getscripts`, `getscriptbytecode`, `decompile`, `getsenv` и таблицу `scripts` (`get`, `bytecode`, `decompile`, `env`). `getsenv` — пустая таблица-заглушка. Декомпилятор не включён: `decompile` не обещает восстановить исходник. `LuaGc` предоставляет собственные диагностические операции `getgc`, `findgc` и другие; они не являются полным Roblox executor API.

## Legacy worker API

**Весь раздел ниже относится только к прежней изолированной worker VM.** Обычный native Run не регистрирует `astolfo.*`, `UI.*`, модули и файловые helpers из этого раздела. Сохранённые примеры worker проверяются отдельно; их успешный тест не подтверждает native API.

### Клиент и диагностика

| Вызов | Результат |
| --- | --- |
| `astolfo.stats()` | `{fps, width, height, version}`: FPS и размеры оверлея, версия |
| `astolfo.profile()` | `last_ms`, `average_ms`, `peak_ms`, `cpu_ms`, `calls`, `lua_bytes`, `peak_lua_bytes`, `tasks`, `connections`, `modules`, `draws`, `widgets` |
| `astolfo.players()` / `getplayers()` | Массив `{id, name, display, health, x, y, on_screen}` |
| `getlocalplayer()` | Объект локального Player из сервиса Players, либо `nil` |
| `astolfo.on_frame(fn)` | Один callback `fn(dt)`; повторный вызов заменяет его |
| `print(...)`, `warn(...)` | Вывод в консоль Scripts |
| `identifyexecutor()` / `getexecutorname()` | Имя клиента и версия |
| `getgenv()`, `getrenv()` | Окружение текущей VM |
| `getfenv([functionOrLevel])` | Окружение Lua-функции; без аргумента или с 0/1 — глобальное окружение VM |
| `setfenv(fn, env)` | Устанавливает окружение Lua-функции; возвращает fn, не меняя окружения соседних closures |
| `base64encode(text)` | Стандартный Base64; для совместимости останавливается на первом NUL-байте |
| `base64decode(text)` | Декодирует Base64 в строку байтов; неверные символы и padding вызывают ошибку |
| `typeof(value)` | Тип Lua или имя реализованного типа данных |
| `tick()`, `time()`, `astolfo.time()` | Монотонное время с запуска Windows в секундах; это не Unix timestamp |
| `getfps()` | FPS оверлея |
| `load(source[, name])`, `loadstring(...)` | Компиляция текстового Lua: функция либо `nil, error` |

`astolfo.profile()` возвращает время последнего завершённого запроса worker; память измеряется при вызове. UI-профилировщик сохраняет последние значения после Stop и сбрасывается при Run. Это не суммарное время всего оверлея.

### Планировщик и события

| Вызов | Поведение |
| --- | --- |
| `task.spawn(fn, ...)` | Планирует coroutine, возвращает её |
| `task.defer(fn, ...)` | Откладывает выполнение до следующего шага |
| `task.delay(seconds, fn, ...)` | Планирует отложенный вызов |
| `task.wait([seconds])` / `wait(...)` | Уступает выполнение; возвращает прошедшее время планировщика |
| `task.cancel(thread)` | Отменяет задачу |
| `spawn`, `delay` | Алиасы `task.spawn`, `task.delay` |
| `signal:Connect(fn)` | Создаёт подписку |
| `signal:Once(fn)` | Подписка на один вызов |
| `connection:Disconnect()` | Отключает подписку и отменяет её ожидающие callbacks |
| `connection.Connected` | Состояние подписки |
| `getconnections(signal)` | Копия списка живых соединений сигнала этой VM |
| `neuron_getconnections(signal)` | Алиас getconnections |
| `firesignal(signal, ...)` | Планирует enabled-подписки сигнала; сохраняет nil в аргументах |
| `connection:Disable()` / `Enable()` | Временно отключает/включает подписку |
| `connection:Fire(...)` / `Defer(...)` | Явно планирует свой callback; даже если он disabled, но ещё Connected |

Соединения также содержат `Function`, `Enabled`, `LuaConnection = true`, `ForeignState = false`, `Thread` (последняя запланированная coroutine, до первого вызова может быть nil). Disconnect необратим; Enable не восстанавливает удалённую подписку. Getconnections/firesignal принимают только сигналы, созданные нашей VM, а не произвольные таблицы или сигналы движка Roblox. Эти вызовы работают через планировщик, не синхронно внутри вызывающего кода.

Сигналы:

- `RunService.Heartbeat(dt)`, `RenderStepped(dt)`, `Stepped(time, dt)` — шаги клиентского планировщика, а не движка Roblox.
- `Players.PlayerAdded(player)`, `PlayerRemoving(player)`.
- `Player.CharacterAdded(model)`, `CharacterRemoving(model)`.
- `UserInputService.InputBegan(input, false)`, `InputEnded(input, false)`; `input.KeyCode` — VK-код, `input.UserInputType` — строка `Keyboard` или `MouseButton`.

### Объекты и сервисы

```lua
local Players = game:GetService('Players')
local Workspace = game:GetService('Workspace')
local RunService = game:GetService('RunService')
local Input = game:GetService('UserInputService')
local HttpService = game:GetService('HttpService')
```

| Объект | Доступно |
| --- | --- |
| `game` | `PlaceId`, `GameId`, `GetService(name)`, `IsLoaded()` |
| `Players` | `GetPlayers()`, `LocalPlayer`, события игроков |
| `Player` | `Name`, `DisplayName`, `UserId`, `Team` (имя команды), `Character`, `GetMouse()` (`X/Y`), события персонажа |
| `Workspace` / `workspace` | `CurrentCamera`, иерархия наблюдаемых персонажей |
| `Camera` | `Position`, `FieldOfView`, `ViewportSize`, `WorldToViewportPoint(v)`, `WorldToScreenPoint(v)` |
| `Model` | `PrimaryPart`, дочерние части и Humanoid |
| `Humanoid` | `Health`, `MaxHealth` |
| `Part` | `Position`, `Size`, `Velocity`, `AssemblyLinearVelocity` |
| `UserInputService` | `IsKeyDown(vk)`, `GetMouseLocation()`, события ввода |
| `HttpService` | `JSONEncode(value)`, `JSONDecode(text)`; HTTP-запросов нет |
| `HttpService:GenerateGUID([wrapBraces])` | UUID v4; false убирает фигурные скобки |

Общие поля объектов: `Name`, `ClassName`, `Parent`. Общие методы: `GetChildren()`, `GetDescendants()`, `FindFirstChild(name)`, `FindFirstChildOfClass(class)`, `FindFirstChildWhichIsA(class)`, `IsA(class)`, `GetFullName()`, `IsDescendantOf(parent)`.

`IsA` распознаёт конкретный класс, `Instance` и наследование `Part → BasePart`; полной таблицы наследования Roblox нет. Идентичность персонажа меняется при изменении наблюдаемого токена; имя персонажа само по себе не определяет respawn.

### Координаты и клавиши

| Вызов | Результат |
| --- | --- |
| `WorldToScreen(Vector3)` / `worldtoscreen(...)` / `astolfo.world_to_screen(...)` | `Vector2, onScreen` |
| `Camera:WorldToViewportPoint(Vector3)` | `Vector3(x, y, 0), onScreen`; глубина не измеряется |
| `getmousepos()` | `Vector2` курсора в клиентской области Roblox |
| `iskeypressed(vk)`, `iskeydown(vk)` | Состояние клавиши при фокусе Roblox |
| `isrbxactive()` | Фокус Roblox |

`Enum.KeyCode` содержит A–Z, F1–F12, Space, Escape, Return, Tab, Left/RightShift, Left/RightControl, MouseButton1/2/3. Значения — числовые VK-коды, а не userdata Roblox EnumItem. Drawing использует пиксели оверлея. Проекция использует размеры переданного снимка оверлея; курсор — координаты клиентской области, что следует учитывать при окне не на весь экран.

### Типы данных

| Тип | Конструкторы и поля | Методы |
| --- | --- | --- |
| `Vector2` | `new(x,y)`, zero, one, xAxis, yAxis; X/Y, Magnitude, Unit | Dot, Angle, Lerp, FuzzyEq, Abs, Ceil, Floor, Min, Max, Sign |
| `Vector3` | `new(x,y,z)`, zero, one, xAxis/yAxis/zAxis; X/Y/Z, Magnitude, Unit | Методы Vector2 и Cross |
| `Color3` | `new(r,g,b)` (0–1), fromRGB (0–255), fromHSV, fromHex; R/G/B | Lerp, ToHex, ToHSV |
| `CFrame` | new(), new(Vector3), new(x,y,z), new(x,y,z,qx,qy,qz,qw), new(x,y,z,9 элементов матрицы); Angles, fromOrientation, lookAt | Inverse, Lerp, GetComponents, PointToObjectSpace/WorldSpace, VectorToObjectSpace/WorldSpace, ToObjectSpace/WorldSpace, ToEulerAnglesXYZ, ToOrientation |
| `Ray` | `new(origin,direction)` | Origin, Direction |
| `UDim` | `new(scale,offset)` | Scale, Offset |
| `UDim2` | `new(xs,xo,ys,yo)` или `new(UDim,UDim)`, fromOffset, fromScale | X/Y |

Векторы поддерживают `+`, `-`, `*`, `/`, унарный минус и сравнение компонентов. CFrame поддерживает композицию `CFrame * CFrame`, преобразование `CFrame * Vector3` и свойства Position, X/Y/Z, RightVector, UpVector, LookVector.

### Drawing

`Drawing.new(type)` создаёт `Text`, `Line`, `Square`, `Circle` или `Triangle`. Общие поля: `Visible` (изначально false), `Color` (Color3), `Transparency` (0 — прозрачный, 1 — непрозрачный), `ZIndex`. Удаление: `Remove()` или `Destroy()`.

| Тип | Поля |
| --- | --- |
| Text | Position, Text, FontSize, Center, Outline |
| Line | From, To, Thickness |
| Square | Position, Size, Filled, Thickness, Corner |
| Circle | Position, Radius, Filled, Thickness |
| Triangle | PointA/B/C, Filled |

Толщина Line/Square ограничена 1–16 px, скругление Square — 0–100 px, толщина Circle — 1–10 px. У Circle фиксированная детализация. Изображения и выбор пользовательского шрифта не реализованы.

Для непосредственной отрисовки в callback:

```lua
astolfo.draw.text(x, y, text[, packedColor])
astolfo.draw.line(x1, y1, x2, y2[, packedColor])
astolfo.draw.rect(x1, y1, x2, y2[, packedColor])
astolfo.draw.filled_rect(x1, y1, x2, y2[, packedColor])
astolfo.draw.styled_text(x, y, text, packedColor, fontSize, center, outline)
astolfo.draw.styled_line(x1, y1, x2, y2, packedColor, thickness)
astolfo.draw.styled_rect(x1, y1, x2, y2, packedColor, thickness, corner)
astolfo.draw.styled_filled_rect(x1, y1, x2, y2, packedColor, thickness, corner)
astolfo.draw.circle(x, y, radius, thickness[, packedColor])
astolfo.draw.filled_circle(x, y, radius, thickness[, packedColor])
astolfo.draw.triangle(ax, ay, bx, by, packedColor, cx, cy, filled)
```

`astolfo.color(r,g,b,a)` упаковывает компоненты 0–1 в числовой ABGR-цвет. Без цвета используется белый. Каждый callback заменяет предыдущий пакет рисунков; устаревший пакет работающего скрипта скрывается через 250 мс.

### UI

`UI.AddTab(name, function(tab) ... end)` регистрирует callback построения контролов. Он вызывается каждый шаг; не создавайте в нём новые Drawing-объекты без кэширования. Контролы находятся внутри Scripts.

```lua
local section = tab:Section(name, side[, pages[, height]])
```

`side` и `height` пока не изменяют размещение. Если переданы `pages = {'Main','Extra'}`, появляется выбор Page; `section.page` содержит индекс с нуля.

| Метод секции | Аргументы |
| --- | --- |
| Toggle | `(id, label[, default[, callback]])` |
| SliderInt | `(id, label, min, max[, default[, callback]])` |
| SliderFloat | `(id, label, min, max[, default[, format[, callback]]])`; format пока не меняет виджет |
| Combo | `(id, label, items[, defaultIndex[, callback]])`; индексы с нуля, callback получает index/text |
| Button | `(label[, callback])`; переданные размеры пока не меняют виджет |
| InputText | `(id, label[, default[, callback]])`; callback при изменениях |
| ColorPicker | `(id[, r,g,b,a[, callback]])`; callback получает Color3/alpha |
| Keybind | `(id[, vk[, mode]])` |
| Text / Tip / Spacing | `(text)` / `(text)` / `()`; Tip выводится текстом |

Общие методы виджета: `GetValue()`, `SetValue(value)`, `.value`. Значения также доступны через `UI.GetValue(id)`, `UI.SetValue(id,value)`. ID должен быть уникален внутри скрипта. Default применяется только при первом создании значения.

Combo: `Add(text)`, `Remove(text)`, `Clear()`, `GetItems()`, `GetText()`. Список сохраняется между шагами UI; изменяйте его по событию/кнопке, а не каждый кадр.

Keybind: `IsEnabled()`, `GetKey()`, `SetKey(vk)`, `GetKeyName()`, `GetType()`, `SetType(mode)`. `.value` — активность, а `GetValue()` — сохранённый VK-код. Режимы: `hold` — пока удерживается; `toggle` — смена состояния по нажатию; `click` — один шаг на нажатие; `always` — всегда активен. Для редактирования VK-кода пока используется числовой слайдер.

`UI.RemoveTab(name)` удаляет callback. `UI.SaveConfig(name)` и `UI.LoadConfig(name)` сохраняют/восстанавливают значения и режимы биндов. Загрузка не создаёт контролы и не вызывает их callbacks; текущие состояния toggle/click не сохраняются. Файл: `astolfo/scripts/files/ui_<name>.json`.

### Файлы, JSON и утилиты

- `readfile(name)`, `writefile(name,text)`, `appendfile(name,text)`, `isfile(name)`, `delfile(name)`, `listfiles()` — только каталог `astolfo/scripts/files`.
- `HttpService:JSONEncode(value)`, `JSONDecode(text)`; также `astolfo.json_encode`, `json_decode`. Вложенность ограничена; JSON-объект — до 128 ключей, массив — до 64 элементов при кодировании. Пустая Lua-таблица кодируется как объект.
- `require(name)` — локальный Lua-модуль; [инструкция](getting-started.md#legacy-worker-модули-и-ui).
- `math.clamp/sign/round`, `table.clone/clear/find/create`, `string.split`; обычные библиотеки math/string/table/utf8/coroutine из Lua 5.4 также доступны.
