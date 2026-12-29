import { useId } from "react";
import { Badge } from "@/components/ui/badge";
import { CALENDAR_STYLE } from "@/components/month-calendar/calendar-style";
import { monthType } from "@/components/month-calendar/month-typography";
import { getProgramBadgesConfig, type TbaActivity, type TbaSessionGroup } from "@/lib/data";
import { cn } from "@/lib/utils";

interface TbaActivitiesProps {
  groups: TbaSessionGroup[];
  program: string;
  showSessionLabels?: boolean;
  className?: string;
}

export function TbaActivities({ groups, program, showSessionLabels = false, className }: TbaActivitiesProps) {
  const headingId = useId();

  if (groups.every((group) => group.activities.length === 0)) return null;

  return (
    <section aria-labelledby={headingId} className={cn("flex flex-col gap-4", className)}>
      <h3 id={headingId} className="text-xl font-semibold leading-7 text-foreground">
        To Be Announced
      </h3>
      {groups.map((group) => (
        <div key={group.sessionId} className="flex flex-col gap-2">
          {showSessionLabels ? (
            <h4 className="text-sm font-medium text-muted-foreground">{group.label}</h4>
          ) : null}
          <ul className="flex flex-col gap-4">
            {group.activities.map((activity) => (
              <TbaActivityRow
                key={`${activity.name}|${activity.programType ?? ""}|${activity.details ?? ""}`}
                activity={activity}
                program={program}
              />
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

function TbaActivityRow({ activity, program }: { activity: TbaActivity; program: string }) {
  const badges = getProgramBadgesConfig(activity, program);

  return (
    <li className="flex min-w-0 flex-col gap-1 py-1">
      {badges.length > 0 ? (
        <div className="flex w-fit flex-wrap gap-2">
          {badges.map((badge) => (
            <Badge
              key={badge.label}
              variant="secondary"
              className={cn("h-auto rounded-full px-3 py-1", badge.bgClass, badge.textClass)}
            >
              {badge.label}
            </Badge>
          ))}
        </div>
      ) : null}
      <div className="flex items-start gap-2">
        <div className="flex h-[1lh] shrink-0 items-center">
          <span className={cn("size-2 shrink-0 rounded-full", CALENDAR_STYLE[activity.type].dot)} aria-hidden />
        </div>
        <h4 className={monthType.eventTitle}>{activity.name}</h4>
      </div>
      {activity.details ? <p className={monthType.eventMeta}>{activity.details}</p> : null}
    </li>
  );
}
