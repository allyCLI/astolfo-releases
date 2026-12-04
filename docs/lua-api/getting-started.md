# Быстрый старт

[← Lua API](index.md)

## Первый запуск

1. Откройте **Tools → Scripts** в Astolfo 1.0.24 или новее.
2. Вставьте код в редактор и нажмите **Run**.
3. Результат `print` и ошибки появляются в консоли ниже.
4. **Stop** останавливает скрипт, очищает его рисунки и UI.

```lua
print('Hello from Lua')
print('Client:', astolfo.stats().version)
```

Один Run запускает один основной скрипт. Повторный Run заменяет предыдущий и создаёт новую VM. Модули этого скрипта используют ту же VM.

## Сохранение исходника

Введите имя в поле слева от **Load / Save**. **Save** сохраняет текущий исходник, **Load** загружает его в редактор. Загрузка не запускает код автоматически.

Файл находится в `astolfo/scripts/<имя>.lua` рядом с `astolfo.exe`. Имя содержит латинские буквы, цифры, `_` и `-`; суффикс `.lua` можно не указывать.

## Код, который работает постоянно

Не используйте непрерывный цикл без паузы. Подпишитесь на кадры или уступайте выполнение через `task.wait`:

```lua
local connection = game:GetService('RunService').Heartbeat:Connect(function(dt)
    -- dt — шаг планировщика в секундах.
end)
task.delay(10, function() connection:Disconnect() end)
```

```lua
task.spawn(function()
    for i = 1, 3 do
        print('Tick', i)
        task.wait(1)
    end
end)
```

## Локальные модули

Создайте `astolfo/scripts/modules/palette.lua`:

```lua
return {accent = Color3.fromRGB(193, 154, 164)}
```

Основной скрипт:

```lua
local palette = require('palette')
print(palette.accent:ToHex())
```

`require('helpers.palette')` ищет `modules/helpers/palette.lua`. Повторная загрузка возвращает кэшированный результат. Кэш сбрасывается при Run. Циклические зависимости вызывают ошибку.

## Настройки скрипта

Исходник и настройки сохраняются отдельно. Для значений UI используйте:

```lua
UI.SetValue('radius', 24)
UI.SaveConfig('my_script')
UI.SetValue('radius', 10)
UI.LoadConfig('my_script')
assert(UI.GetValue('radius') == 24)
```

Настройки записываются в `astolfo/scripts/files/ui_my_script.json`. Автоматической загрузки нет. Чтобы обработать отсутствие файла, используйте `pcall(UI.LoadConfig, 'my_script')`.

## Как понять нагрузку

Откройте **Script performance** в Scripts. Там показаны время обработки в worker, память Lua, задачи, подписки, модули, рисунки и UI-контролы. Время отрисовки и чтение игровых данных в родительском процессе в этот замер не входят.
