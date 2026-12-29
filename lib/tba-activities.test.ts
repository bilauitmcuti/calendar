import { describe, expect, it } from "vitest";
import { parseCalendarSessionResponse } from "@/lib/calendar-api";
import { assignCalendarStoreSnapshot, getSnapshot } from "@/lib/calendar-store";
import { getTbaGroupsForSessions } from "@/lib/data";

const exam = { name: "Peperiksaan / Penilaian Khas", type: "examination", group: "B", allStudents: true };
const registration = { name: "Pendaftaran Online", type: "registration", group: "B", programType: "Diploma" };

describe("tbaActivities", () => {
  it("keeps undated rows without adding dates, and defaults to an empty list", () => {
    expect(parseCalendarSessionResponse({ activities: [], tbaActivities: [registration] }).tbaActivities).toEqual([
      registration,
    ]);
    expect(parseCalendarSessionResponse({ activities: [] }).tbaActivities).toEqual([]);
  });

  it("applies the type toggles and program filter", () => {
    const { tbaActivities } = parseCalendarSessionResponse({ tbaActivities: [exam, registration] });
    assignCalendarStoreSnapshot({
      ...getSnapshot(),
      sessionOptions: [{ id: "B-20272", label: "Mar - Aug 2027", group: "B" }],
      sessions: { "B-20272": { activities: [], tbaActivities } },
    });
    const names = (filters: Parameters<typeof getTbaGroupsForSessions>[1]) =>
      getTbaGroupsForSessions(["B-20272"], filters).flatMap((g) => g.activities.map((a) => a.name));

    expect(names({ selectedProgram: "All" })).toEqual([exam.name, registration.name]);
    expect(names({ selectedProgram: "All", showOthersExams: false })).toEqual([registration.name]);
    expect(names({ selectedProgram: "Bachelor" })).toEqual([exam.name]);
    expect(names({ selectedProgram: "All", showOthersExams: false, showRegistration: false })).toEqual([]);
  });
});
