/** The agents service sends what the server expects. */
import api from "@/lib/api";
import agentsService from "@/lib/agentsService";

vi.mock("@/lib/api", () => ({ default: { apiFetch: vi.fn().mockResolvedValue({}) } }));

test("registering a farmer sends the form data itself, so the documents go as multipart", async () => {
  const data = new FormData();
  data.append("fullName", "Ama Mensah");
  await agentsService.registerFarmer(data);
  expect(api.apiFetch).toHaveBeenCalledWith("/api/agents/register-farmer", { method: "POST", body: data });
});
