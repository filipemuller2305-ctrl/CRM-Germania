"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  List,
  Plus,
} from "lucide-react";
import { ActivityFormModal } from "@/components/activity-form-modal";
import { PageHeader } from "@/components/page-header";
import type { ActivityStatus } from "@/data/scg-data";
import { useScgStore } from "@/data/scg-store";

const weekDays = [
  { key: "2026-07-27", day: "Seg", date: "27" },
  { key: "2026-07-28", day: "Ter", date: "28" },
  { key: "2026-07-29", day: "Qua", date: "29" },
  { key: "2026-07-30", day: "Qui", date: "30", today: true },
  { key: "2026-07-31", day: "Sex", date: "31" },
];
const timeSlots = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];

export default function AgendaPage() {
  const { activities } = useScgStore();
  const [view, setView] = useState<"week" | "list">("week");
  const [status, setStatus] = useState<ActivityStatus>("Agendada");
  const [modalOpen, setModalOpen] = useState(false);
  const visibleActivities = useMemo(
    () => activities.filter((activity) => activity.status === status),
    [activities, status],
  );

  return (
    <div className="scg-page">
      <PageHeader
        title="Agenda"
        description="Atividades futuras e histórico das concluídas em uma única agenda."
        actions={
          <>
            <span className="scg-pill scg-pill-amber">Alertas em tela · pop-ups no futuro</span>
            <button type="button" className="scg-button scg-button-primary" onClick={() => setModalOpen(true)}><Plus size={15} /> Nova atividade</button>
          </>
        }
      />

      <div className="scg-toolbar">
        <div className="scg-tabs">
          {(["Agendada", "Concluída"] as ActivityStatus[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setStatus(item)}
              className={`scg-button${status === item ? " is-selected" : ""}`}
            >
              {item === "Agendada" ? <Clock3 size={14} /> : <CheckCircle2 size={14} />}
              {item === "Agendada" ? "Programadas" : "Concluídas"}
            </button>
          ))}
        </div>
        <div className="scg-tabs">
          <button type="button" className="scg-button"><ChevronLeft size={14} /></button>
          <span className="scg-pill">27 a 31 de julho</span>
          <button type="button" className="scg-button"><ChevronRight size={14} /></button>
          <button type="button" onClick={() => setView("week")} className={`scg-button${view === "week" ? " is-selected" : ""}`}>
            <CalendarDays size={14} /> Semana
          </button>
          <button type="button" onClick={() => setView("list")} className={`scg-button${view === "list" ? " is-selected" : ""}`}>
            <List size={14} /> Lista
          </button>
        </div>
      </div>

      {view === "week" ? (
        <section className="scg-card scg-calendar">
          <div className="scg-calendar-corner" />
          {weekDays.map((day) => (
            <div key={day.key} className={`scg-calendar-day${day.today ? " is-today" : ""}`}>
              <span>{day.day}</span>
              <strong>{day.date}</strong>
            </div>
          ))}
          {timeSlots.map((time) => (
            <div key={time} className="scg-calendar-row">
              <span className="scg-calendar-time">{time}</span>
              {weekDays.map((day) => {
                const slotActivities = visibleActivities.filter(
                  (activity) => activity.date === day.key && activity.time.slice(0, 2) === time.slice(0, 2),
                );
                return (
                  <div key={day.key} className={`scg-calendar-cell${day.today ? " is-today" : ""}`}>
                    {slotActivities.map((activity) => (
                      <Link key={activity.id} href={`/agenda/${activity.id}`} className={`scg-calendar-event${activity.alert === "Atrasada" ? " is-overdue" : ""}`}>
                        <strong>{activity.time} · {activity.title}</strong>
                        <span>{activity.type} · {activity.owner}</span>
                      </Link>
                    ))}
                  </div>
                );
              })}
            </div>
          ))}
        </section>
      ) : (
        <section className="scg-card scg-card-section">
          <div className="scg-section-heading">
            <div>
              <h2>{status === "Agendada" ? "Atividades programadas" : "Histórico de atividades"}</h2>
              <p>Clique em uma atividade para abrir o ambiente completo.</p>
            </div>
          </div>
          <div className="scg-priority-list">
            {visibleActivities.map((activity) => (
              <Link key={activity.id} href={`/agenda/${activity.id}`} className="scg-priority-row">
                <span className="scg-icon-box">
                  {activity.status === "Concluída" ? <CheckCircle2 size={16} /> : <CalendarDays size={16} />}
                </span>
                <span className="scg-priority-copy">
                  <strong>{activity.title}</strong>
                  <span>{activity.dateLabel} · {activity.time} · {activity.objective}</span>
                </span>
                <span className={activity.alert === "Atrasada" ? "scg-pill scg-pill-rose" : "scg-pill"}>
                  {activity.status}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
      <ActivityFormModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
