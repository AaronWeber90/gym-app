import { dataClient } from "@api";
import { useNavigate, useParams } from "@solidjs/router";
import { useQueryClient } from "@tanstack/solid-query";
import { createMemo } from "solid-js";
import { overviewSessionsQueryKey } from "../../overview/utils/fetch-overview-sessions";
import { createChildWorkoutsResource } from "./create-child-workouts-resource";
import { createCurrentWorkout } from "./create-current-workout";
import { workoutsQueryKey } from "./create-workout-resource";

export const createWorkoutPageState = () => {
	const queryClient = useQueryClient();
	const navigate = useNavigate();
	const params = useParams<{ id: string }>();

	const currentWorkout = createCurrentWorkout(() => params.id);
	const { childWorkouts, refetch: refetchChildWorkouts } =
		createChildWorkoutsResource(() => params.id);

	const latestExercises = createMemo(() => {
		const sessions = childWorkouts();
		if (!sessions || sessions.length === 0) {
			return;
		}
		const latestId = sessions[0].id;
		const cached = queryClient.getQueryData<{ exercises?: unknown[] }>([
			"workoutSession",
			params.id,
			latestId,
		]);
		if (!cached?.exercises || cached.exercises.length === 0) {
			return;
		}
		return cached.exercises as {
			name: string;
			sets: { weight: number; reps: number }[];
		}[];
	});

	const handleDelete = async () => {
		try {
			await dataClient.deleteWorkout(params.id);
			navigate("/workouts");
		} catch (err) {
			console.error("Failed to delete workout:", err);
		}
	};

	const handleSessionSaved = async () => {
		await refetchChildWorkouts();
		await queryClient.invalidateQueries({ queryKey: workoutsQueryKey });
		await queryClient.invalidateQueries({ queryKey: overviewSessionsQueryKey });
		await queryClient.invalidateQueries({
			queryKey: ["previousSession", params.id],
		});
	};

	const handleSessionDeleted = async (sessionId: string) => {
		await dataClient.deleteSession(params.id, sessionId);
		await handleSessionSaved();
	};

	return {
		currentWorkout,
		childWorkouts,
		latestExercises,
		handleDelete,
		handleSessionSaved,
		handleSessionDeleted,
		workoutId: () => params.id,
	};
};
