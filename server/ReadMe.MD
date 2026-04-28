# API для системы Биосфера-У

## Описание
REST API для работы с базой данных "Биосфера-У" и MQTT сервером Mosquitto.

## Установка

1. Клонировать репозиторий:
```bash
git clone <repository-url>
cd biosphera-api

Основные маршруты API
Организмы

    GET /api/organisms - Получить все организмы

    GET /api/organisms/:id - Получить организм по ID

    POST /api/organisms - Создать новый организм

    PUT /api/organisms/:id - Обновить организм

    GET /api/organisms/search/:query - Поиск организмов

Устройства

    GET /api/devices - Получить все устройства

    GET /api/devices/:id - Получить устройство по ID

    POST /api/devices - Создать новое устройство

    POST /api/devices/:id/bind-organism - Привязать организм к устройству

    POST /api/devices/:code/command - Отправить команду устройству

    GET /api/devices/:id/metrics - Получить метрики устройства

Мониторинг

    GET /api/monitoring/organism/:configId - Мониторинг организма

    GET /api/monitoring/organism/:configId/events - События организма

    POST /api/monitoring/organism/:configId/events - Добавить событие

    GET /api/monitoring/alerts - Получить оповещения

MQTT

    GET /api/mqtt/status - Статус MQTT подключения

    POST /api/mqtt/subscribe - Подписаться на тему

    POST /api/mqtt/publish - Опубликовать сообщение

    POST /api/mqtt/command/:deviceCode - Отправить команду устройству


Данные от Оазис-А модулей
{
  "temperature": 24.5,
  "humidity": 75,
  "water_consumption": 2.3,
  "efficiency": 92,
  "co2": 450,
  "light": 1200,
  "ph": 7.2,
  "status": "активно"
}

Команды устройствам
{
  "command": "set_parameter",
  "parameters": {
    "parameter": "temperature",
    "value": 25.0
  }
}

Создание устройства
curl -X POST http://localhost:3000/api/devices \
  -H "Content-Type: application/json" \
  -d '{
    "device_code": "Оазис-У #06",
    "device_name": "Биомодуль для орхидеи",
    "device_type_id": 1,
    "sector_id": 1,
    "location": "Лаборатория 2"
  }'


Отправка команды устройству

curl -X POST http://localhost:3000/api/mqtt/command/Оазис-У%20#05 \
  -H "Content-Type: application/json" \
  -d '{
    "command": "set_parameter",
    "parameters": {
      "parameter": "temperature",
      "value": 23.5
    }
  }'


Структура базы данных

API использует структуру базы данных, созданную скриптом db create script.sql.
Основные таблицы:

    organisms_catalog - Каталог организмов

    system_devices - Устройства системы

    device_organism_config - Связь устройств с организмами

    device_metrics - Метрики устройств

    organism_monitoring - Мониторинг организмов

    system_notifications - Уведомления системы

Добавленные функции:
1. Удаление организма

    DELETE /api/organisms/:id - мягкое удаление (установка is_active = FALSE)

    DELETE /api/organisms/:id/hard - полное удаление (только для админов)

    Проверка связанных устройств перед удалением

2. Поиск посимвольно (autocomplete)

    GET /api/organisms/search/autocomplete?q=мон - поиск по первым символам

    Поддерживает поиск по: common_name, latin_name, family, genus, species

    Возвращает первые 10 результатов с сортировкой по релевантности

3. Расширенный поиск

    GET /api/organisms/search/advanced - с поддержкой всех фильтров:

        query - текстовый поиск

        kingdom_id, class_id, family - таксономические фильтры

        difficulty - сложность ухода

        habitat_type, climate_zone - фильтры среды обитания

        Пагинация (page, limit)

4. Отборы по таксономии

    GET /api/organisms/kingdom/:kingdom - организмы по царству

    GET /api/organisms/class/:class - организмы по классу

    GET /api/organisms/family/:family - организмы по семейству

    Все методы поддерживают пагинацию

5. Улучшенный основной маршрут

    GET /api/organisms теперь поддерживает:

        Фильтры: kingdom, class, family, difficulty

        Сортировку: sort и order

        Пагинацию: page и limit

        Возвращает метаданные пагинации

6. Статистика

    GET /api/organisms/stats/summary - общая статистика по организмам:

        Количество по царствам, классам

        Распределение по сложности

        Распределение по среде обитания

Примеры использования:

    Поиск с автодополнением:

bash

GET /api/organisms/search/autocomplete?q=мон

    Фильтрация по царству и классу:

bash

GET /api/organisms?kingdom=Растения&class=Покрытосеменные&page=1&limit=10

    Расширенный поиск:

bash

GET /api/organisms/search/advanced?query=тропический&difficulty=средний&habitat_type=тропический лес

    Удаление организма:

bash

DELETE /api/organisms/5

    Получение организмов семейства:

bash

GET /api/organisms/family/Ароидные