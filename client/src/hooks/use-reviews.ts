import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { CreateYearlyReviewRequest } from "@shared/schema";

export function useYearlyReview(year: number) {
  return useQuery({
    queryKey: ["review", year],
    queryFn: async () => {
      const url = buildUrl(api.reviews.get.path, { year });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch yearly review");
      return api.reviews.get.responses[200].parse(await res.json());
    },
  });
}

export function useSaveYearlyReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateYearlyReviewRequest) => {
      const res = await fetch(api.reviews.save.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to save review");
      return api.reviews.save.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["review", variables.year] });
    },
  });
}
