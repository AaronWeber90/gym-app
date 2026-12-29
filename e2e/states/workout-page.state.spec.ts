import { expect, test } from "@playwright/test";

const workoutId = "b8ce5bf7-0c0b-4288-8ffd-f39f25df81ae";
const olderSessionId = "10000000-0000-4000-8000-000000000001";
const newerSessionId = "10000000-0000-4000-8000-000000000002";

async function seedWorkoutWithSessions(page: import("@playwright/test").Page) {
	await page.goto("/#/workouts");
	await page.evaluate(
		async (fixture) => {
			const root = await navigator.storage.getDirectory();
			const workoutsDir = await root.getDirectoryHandle("workouts", {
				create: true,
			});
			const writeFile = async (
				dir: FileSystemDirectoryHandle,
				name: string,
				content: object,
			) => {
				const file = await dir.getFileHandle(name, { create: true });
				const writable = await file.createWritable();
				await writable.write(JSON.stringify(content));
				await writable.close();
			};
			await writeFile(workoutsDir, `${fixture.workoutId}.json`, {
				id: fixture.workoutId,
				name: "Chronologie",
				created_at: "2026-01-01T00:00:00.000Z",
				exercises: [],
			});
			const sessionDir = await workoutsDir.getDirectoryHandle(
				fixture.workoutId,
				{ create: true },
			);
			for (const { id, date, createdAt } of fixture.sessions) {
				await writeFile(sessionDir, `${id}.json`, {
					id,
					parentId: fixture.workoutId,
					name: "",
					date,
					created_at: createdAt,
					exercises: [],
				});
			}
		},
		{
			workoutId,
			sessions: [
				{
					id: olderSessionId,
					date: "2026-01-01T10:00:00.000Z",
					createdAt: "2026-03-01T10:00:00.000Z",
				},
				{
					id: newerSessionId,
					date: "2026-02-01T10:00:00.000Z",
					createdAt: "2026-02-01T10:00:00.000Z",
				},
			],
		},
	);
}

test("workout page state exposes key accessible elements", async ({ page }) => {
	const workoutName = "Push Day";

	// Seed deterministic workout data so this state test does not depend on prior runs.
	await page.goto("/#/workouts");
	await page.evaluate(
		async ({ id, name }) => {
			const root = await navigator.storage.getDirectory();
			const workoutsDir = await root.getDirectoryHandle("workouts", {
				create: true,
			});
			const file = await workoutsDir.getFileHandle(`${id}.json`, {
				create: true,
			});
			const writable = await file.createWritable();

			await writable.write(
				JSON.stringify(
					{
						id,
						name,
						created_at: new Date().toISOString(),
						exercises: [],
					},
					null,
					2,
				),
			);
			await writable.close();
		},
		{ id: workoutId, name: workoutName },
	);

	await page.goto(`/#/workouts/${workoutId}`);

	await expect(
		page.getByRole("heading", { level: 1, name: workoutName }),
	).toBeVisible();
	await expect(
		page.getByRole("button", { name: "Trainingseinheit hinzufügen" }),
	).toBeVisible();
});

test("editing a session date updates its order and persists", async ({
	page,
}) => {
	await seedWorkoutWithSessions(page);

	await page.goto(`/#/workouts/${workoutId}`);
	const sessionLinks = page.locator(`a[href^="#/workouts/${workoutId}/"]`);
	await expect(sessionLinks).toHaveCount(2);
	await expect(sessionLinks.nth(0)).toHaveAttribute(
		"href",
		`#/workouts/${workoutId}/${newerSessionId}`,
	);

	const olderSessionRow = page
		.locator("li")
		.filter({ has: page.getByRole("link", { name: /01\.01\.26/ }) });
	await olderSessionRow
		.getByRole("button", { name: "Trainingseinheit-Aktionen" })
		.click();
	await olderSessionRow.getByRole("button", { name: "Bearbeiten" }).click();
	await expect(
		olderSessionRow.getByRole("button", { name: "Bearbeiten" }),
	).toBeHidden();
	await page.getByLabel("Datum").fill("2027-04-15");
	await page.getByLabel("Uhrzeit").fill("18:45");
	await page.getByRole("button", { name: "Speichern" }).click();

	await expect(sessionLinks.nth(0)).toHaveAttribute(
		"href",
		`#/workouts/${workoutId}/${olderSessionId}`,
	);
	await page.reload();
	await expect(
		page.locator(`a[href="#/workouts/${workoutId}/${olderSessionId}"]`),
	).toContainText(/15\.04\.27/);
});
