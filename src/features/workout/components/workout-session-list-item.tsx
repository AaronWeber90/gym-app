import type { WorkoutSessionSummary } from "@api";
import type { Component } from "solid-js";
import { createComponent, createSignal, Show } from "solid-js";
import { Badge } from "../../../ui/badge";
import { KebabMenuIcon } from "../../../ui/icons/kebab-menu";
import { TableCellsIcon } from "../../../ui/icons/table-cells";
import { ListItem } from "../../../ui/list-item";
import { formatDate } from "../../../utils/format-date";

type WorkoutSessionListItemProps = {
	workoutId: string;
	session: WorkoutSessionSummary;
	onEdit: (session: WorkoutSessionSummary["session"]) => void;
	onDelete: (sessionId: string) => void | Promise<void>;
};

type WorkoutSessionActionsDropdownProps = {
	onEdit: () => void;
	onDelete: () => void | Promise<void>;
	openOnMount: boolean;
};

export const WorkoutSessionListItem = (props: WorkoutSessionListItemProps) => {
	const [ActionsDropdown, setActionsDropdown] =
		createSignal<Component<WorkoutSessionActionsDropdownProps>>();

	const loadActionsDropdown = async () => {
		const module = await import("./workout-session-actions-dropdown");
		setActionsDropdown(() => module.WorkoutSessionActionsDropdown);
	};

	return (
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
				<Show
					when={ActionsDropdown()}
					fallback={
						<button
							type="button"
							class="btn btn-ghost btn-sm btn-square"
							aria-label="Trainingseinheit-Aktionen"
							onClick={loadActionsDropdown}
						>
							<KebabMenuIcon />
						</button>
					}
				>
					{(ActionsComponent) =>
						createComponent(ActionsComponent(), {
							onEdit: () => props.onEdit(props.session.session),
							onDelete: () => props.onDelete(props.session.id),
							openOnMount: true,
						})
					}
				</Show>
			}
		/>
	);
};
