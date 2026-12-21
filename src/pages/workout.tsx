import type { SessionData } from "@api";
import { createSignal, For, lazy, Show } from "solid-js";
import { WorkoutSessionListItem } from "../features/workout/components/workout-session-list-item";
import { createWorkoutPageState } from "../features/workout/hooks/create-workout-page-state";
import { Header } from "../features/workouts/components/header";
import { ConfirmDeleteButton } from "../ui/confirm-delete-button";
import { EmptyState } from "../ui/empty-state";
import { ListGroup } from "../ui/list-group";

const SessionModal = lazy(() =>
	import("../features/workout/components/create-session-modal").then((m) => ({
		default: m.SessionModal,
	})),
);

const EditSessionDateTimeModal = lazy(() =>
	import("../features/workout/components/edit-session-date-time-modal").then(
		(m) => ({
			default: m.EditSessionDateTimeModal,
		}),
	),
);

export const Workout = () => {
	const {
		currentWorkout,
		childWorkouts,
		latestExercises,
		handleDelete,
		handleSessionSaved,
		handleSessionDeleted,
		workoutId,
	} = createWorkoutPageState();
	const [sessionToEdit, setSessionToEdit] = createSignal<SessionData | null>(
		null,
	);

	return (
		<div class="overflow-x-auto w-full max-w-full">
			<Header
				title={currentWorkout()?.name || ""}
				action={
					<ConfirmDeleteButton
						ariaLabel="Trainingsplan löschen"
						dialogTitle="Trainingsplan löschen?"
						dialogMessage="Der Trainingsplan und alle Sessions werden dauerhaft gelöscht."
						confirmLabel="Löschen"
						onConfirm={handleDelete}
					/>
				}
			/>
			<div class="mt-4">
				<Show when={(childWorkouts()?.length ?? 0) > 0}>
					<ListGroup>
						<For each={childWorkouts()}>
							{(item) => (
								<WorkoutSessionListItem
									workoutId={workoutId()}
									session={item}
									onEdit={setSessionToEdit}
									onDelete={handleSessionDeleted}
								/>
							)}
						</For>
					</ListGroup>
				</Show>
			</div>
			<div>
				<Show when={(childWorkouts()?.length ?? 0) < 1}>
					<EmptyState message="Keine Übungen vorhanden" />
				</Show>
			</div>
			<SessionModal
				parentId={workoutId()}
				previousExercises={latestExercises()}
				onSaved={handleSessionSaved}
			/>
			<Show when={sessionToEdit()}>
				{(session) => (
					<EditSessionDateTimeModal
						workoutId={workoutId()}
						session={session()}
						onClose={() => setSessionToEdit(null)}
						onSaved={handleSessionSaved}
					/>
				)}
			</Show>
		</div>
	);
};
