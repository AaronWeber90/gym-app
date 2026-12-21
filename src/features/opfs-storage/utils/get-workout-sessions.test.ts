import { beforeEach, describe, expect, it, vi } from "vitest";
import { getDir } from "./get-dir";
import { getRootDir } from "./get-root-dir";
import { getWorkoutSessions } from "./get-workout-sessions";

vi.mock("./get-dir", () => ({ getDir: vi.fn() }));
vi.mock("./get-root-dir", () => ({ getRootDir: vi.fn() }));

describe("getWorkoutSessions", () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it("sorts sessions by workout date rather than creation time", async () => {
		const entries = [
			[
				"older-session.json",
				{
					kind: "file",
					getFile: vi.fn().mockResolvedValue({
						text: vi.fn().mockResolvedValue(
							JSON.stringify({
								id: "older-session",
								date: "2026-01-01T10:00:00.000Z",
								created_at: "2026-03-01T10:00:00.000Z",
								exercises: [],
							}),
						),
					}),
				},
			],
			[
				"newer-session.json",
				{
					kind: "file",
					getFile: vi.fn().mockResolvedValue({
						text: vi.fn().mockResolvedValue(
							JSON.stringify({
								id: "newer-session",
								date: "2026-02-01T10:00:00.000Z",
								created_at: "2026-02-01T10:00:00.000Z",
								exercises: [],
							}),
						),
					}),
				},
			],
		] as const;
		const workoutDir = {
			entries: vi.fn().mockImplementation(async function* () {
				yield* entries;
			}),
		};
		const root = {} as FileSystemDirectoryHandle;
		const workoutsDir = {} as FileSystemDirectoryHandle;
		vi.mocked(getRootDir).mockResolvedValue(root);
		vi.mocked(getDir)
			.mockResolvedValueOnce(workoutsDir)
			.mockResolvedValueOnce(
				workoutDir as unknown as FileSystemDirectoryHandle,
			);

		const sessions = await getWorkoutSessions("workout-1");

		expect(sessions.map(({ id }) => id)).toEqual([
			"newer-session",
			"older-session",
		]);
	});
});
