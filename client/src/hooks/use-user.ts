import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { User } from "@shared/schema";

export function useUser(id: number) {
  return useQuery<User>({
    queryKey: [buildUrl(api.users.get.path, { id })],
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { id: number; updates: Partial<User> }) => {
      const res = await fetch(buildUrl(api.users.update.path, { id: params.id }), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params.updates),
      });
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [buildUrl(api.users.get.path, { id: variables.id })] });
    },
  });
}
