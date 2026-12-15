import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import type { Article, Faq, Service, Testimonial, Video } from './types';

export function useServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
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
  useEffect(() => {
    let active = true;
    supabase
      .from('videos')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        setVideos(data ?? []);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  return { videos, loading };
}

export function useFaqs() {
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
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
