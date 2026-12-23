# GridPulse – Design Related Notes

## How the layout answers the questions

**Network health:** The overview first shows healthy, attention, and critical station counts, open faults, and a priority-sorted station table. Clicking a station opens a detail view with chargers, faults, technician tickets, sessions, and a recent energy trend.
**Business performance:** The performance section compares revenue and energy across the selected and the previous period. The chart provides separate views for the current period, previous period, and both together.
**Demand and capacity:** The area-by-hour heatmap shows when charging demand is highest. A ranked list identifies stations with the lowest estimated utilization.


## Design decisions

1. I used a calm, status-first layout using light red, amber, green, and blue colors with pixel type of overall design instead of a dense complicated administration grid. This makes urgent stations easy to find.
2. I used a table for station triage and a heatmap for hourly demand. This is clearer than adding extra charts, because a table is better for decisions and a heatmap is better for understanding peak time patterns.

Alternative layouts, such as a large Dhaka area map, chart etc., were set aside because they could hide the urgent operational information on a first morning review.

## Data handling

The app removes duplicate session IDs, sessions with missing required fields, unknown station/charger references, negative or invalid energy and revenue values, and sessions with an invalid duration. It also keeps resolved and unresolved faults separate and does not treat technician tickets as faults unless a matching open fault exists.

Station health is based on unresolved faults: critical faults are highest priority, high faults or two or more open faults need attention, and one lower-priority open fault also receives attention. Utilization is labeled as an estimate because the export does not provide real charger occupancy. It is calculated as sessions per charger per day, with 8 sessions per charger per day representing 100%.

## AI use

I used AI tools to help in organizing the dashboard structure, inspect and clean the exported data, generate implementation suggestions, and review the final build. I made and checked the project decisions, code, and presentation based on the requirements.
