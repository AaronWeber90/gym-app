import type { WorkoutSessionSummary } from "@api";
import { Show } from "solid-js";
import { Badge } from "../../../ui/badge";
import { TableCellsIcon } from "../../../ui/icons/table-cells";
import { ListItem } from "../../../ui/list-item";
import { formatDate } from "../../../utils/format-date";
import { WorkoutSessionActionsDropdown } from "./workout-session-actions-dropdown";

type WorkoutSessionListItemProps = {
	workoutId: string;
	session: WorkoutSessionSummary;
	onEdit: (session: WorkoutSessionSummary["session"]) => void;
	onDelete: (sessionId: string) => void | Promise<void>;
};

export const WorkoutSessionListItem = (props: WorkoutSessionListItemProps) => (
	<ListItem
		href={`/workouts/${props.workoutId}/${props.session.id}`}
		icon={<TableCellsIcon />}
		title={
			<span class="flex items-center gap-2">
				{formatDate(props.session.date, {
					day: "2-digit",
					month: "2-digit",
					year: "2-digit",
				})}
				<Show
					when={
						new Date(props.session.date).toDateString() ===
						new Date().toDateString()
					}
				>
					<Badge variant="neutral" size="sm">
						Heute
					</Badge>
				</Show>
			</span>
		}
		subtitle={`started at ${formatDate(props.session.date, {
			hour: "2-digit",
			minute: "2-digit",
		})}`}
		actions={
			<WorkoutSessionActionsDropdown
				onEdit={() => props.onEdit(props.session.session)}
				onDelete={() => props.onDelete(props.session.id)}
			/>
		}
	/>
);
