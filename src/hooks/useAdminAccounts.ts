import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

interface AdminAccount {
  id: string;
  login: string;
  password: string;
  created_at: string;
}

export function useAdminAccounts() {
  const [adminAccounts, setAdminAccounts] = useState<AdminAccount[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load admin accounts from database
  useEffect(() => {
    const fetchAdmins = async () => {
      const { data, error } = await supabase
        .from("admin_accounts")
        .select("*")
        .order("created_at", { ascending: true });

      if (!error && data) {
        setAdminAccounts(data);
      }
      setIsLoaded(true);
    };

    fetchAdmins();
  }, []);

  const verifyAdmin = useCallback(
    (login: string, password: string): boolean => {
      return adminAccounts.some(
        (a) => a.login === login && a.password === password
      );
    },
    [adminAccounts]
  );

  const addAdmin = useCallback(
    async (login: string, password: string): Promise<boolean> => {
      if (adminAccounts.some((a) => a.login === login)) return false;

      const { data, error } = await supabase
        .from("admin_accounts")
        .insert({ login, password })
        .select()
        .single();

      if (error || !data) return false;

      setAdminAccounts((prev) => [...prev, data]);
      return true;
    },
    [adminAccounts]
  );

  const removeAdmin = useCallback(
    async (login: string, password: string): Promise<boolean> => {
      const account = adminAccounts.find(
        (a) => a.login === login && a.password === password
      );
      if (!account) return false;

      const { error } = await supabase
        .from("admin_accounts")
        .delete()
        .eq("id", account.id);

      if (error) return false;

      setAdminAccounts((prev) => prev.filter((a) => a.id !== account.id));
      return true;
    },
    [adminAccounts]
  );

  return {
    adminAccounts,
    isLoaded,
    verifyAdmin,
    addAdmin,
    removeAdmin,
  };
}
