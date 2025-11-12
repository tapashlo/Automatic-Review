import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

export function useBusinesses() {
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBusinesses();
  }, []);

  async function fetchBusinesses() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('businesses')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBusinesses(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function addBusiness(businessData) {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      const { data, error } = await supabase
        .from('businesses')
        .insert({ ...businessData, owner_id: user.id })
        .select()
        .single();

      if (error) throw error;

      await fetchBusinesses();
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }

  async function updateBusiness(businessId, updates) {
    try {
      const { error } = await supabase
        .from('businesses')
        .update(updates)
        .eq('id', businessId);

      if (error) throw error;

      await fetchBusinesses();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }

  return {
    businesses,
    loading,
    error,
    addBusiness,
    updateBusiness,
    refetch: fetchBusinesses
  };
}
