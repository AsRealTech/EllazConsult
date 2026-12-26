import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import type { Article, Faq, Service, Testimonial, Video } from './types';
import { DEFAULT_ARTICLES, DEFAULT_FAQS, DEFAULT_SERVICES, DEFAULT_TESTIMONIALS, DEFAULT_VIDEO } from './store';
const isSupabaseConfigured = Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);

export function useSupabaseConfigured() {
  const [configured, setConfigured] = useState(isSupabaseConfigured);
  useEffect(() => {
    setConfigured(isSupabaseConfigured);
  }, []);
  return configured;
}

const skipSupabase = Boolean(import.meta.env.VITE_SKIP_SUPABASE === 'true');

export function useServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    if (skipSupabase) {
      console.error('Supabase client is not initialized.');
      setServices(DEFAULT_SERVICES); // Set to default services if supabase is not initialized
      setLoading(false);
      return;
    }
    supabase
      .from('services')
      .select('*')
      .order('sort_order')
      .then(({ data }) => {
        if (!active) return;
        setServices(data ?? []);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  return { services, loading };
}

export function useArticles() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    if (skipSupabase) {
      console.error('Supabase client is not initialized.');
      setArticles(DEFAULT_ARTICLES); // Set to default articles if supabase is not initialized
      setLoading(false);
      return;
    }

    supabase
      .from('articles')
      .select('*')
      .order('published_at', { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        setArticles(data ?? []);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  return { articles, loading };
}

export function useVideos() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    
    if (skipSupabase) {
      console.error('Supabase client is not initialized.');
      setVideos(DEFAULT_VIDEO); // Set to default videos if supabase is not initialized
      setLoading(false);
      return;
    }

    supabase
      .from('videos')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error: fetchError }) => {
        if (!active) return;
        if (fetchError) {
          setError(fetchError.message);
          setVideos([]);
        } else {
          setError(null);
          setVideos(data ?? []);
        }
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  return { videos, loading, error };
}

export function useFaqs() {
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    if (skipSupabase) {
      console.error('Supabase client is not initialized.');
      setFaqs(DEFAULT_FAQS); // Set to default FAQs if supabase is not initialized
      setLoading(false);
      return;
    }

    supabase
      .from('faqs')
      .select('*')
      .order('sort_order')
      .then(({ data }) => {
        if (!active) return;
        setFaqs(data ?? []);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  return { faqs, loading };
}

export function useTestimonials() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    if (skipSupabase) {
      console.error('Supabase client is not initialized.');
      setTestimonials(DEFAULT_TESTIMONIALS); // Set to default testimonials if supabase is not initialized
      setLoading(false);
      return;
    }
    supabase
      .from('testimonials')
      .select('*')
      .order('sort_order')
      .then(({ data }) => {
        if (!active) return;
        setTestimonials(data ?? []);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  return { testimonials, loading };
}

/** Simple client-side data cache buster: re-usable single fetch with refetch. */
export function useRefetchable<T>(fetcher: () => Promise<T | null>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const load = async () => {
    setLoading(true);
    const result = await fetcher();
    setData(result);
    setLoading(false);
  };
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return { data, loading, refetch: load };
}
