/**
 * BPS Web API Client
 * 
 * This module provides a type-safe interface to interact with the BPS (Badan Pusat Statistik)
 * Web API through our secure Netlify Functions proxy.
 * 
 * Documentation: https://webapi.bps.go.id/documentation/
 */

export interface BPSApiResponse<T = any> {
  status: string;
  'data-availability'?: string;
  data?: T;
  error?: string;
}

export interface DomainData {
  domain_id: string;
  domain_name: string;
  domain_url: string;
}

export interface SubjectData {
  sub_id: number;
  title: string;
  subcat_id: number;
  subcat: string;
  ntabel: number | null;
}

export interface PaginatedResponse<T> {
  page: number;
  pages: number;
  per_page: number;
  count: number;
  total: number;
}

export interface StaticTableData {
  table_id: number;
  title: string;
  subj_id: number;
  subj: string;
  updt_date: string;
  size: string;
  excel: string;
}

export interface PressReleaseData {
  brs_id: number;
  title: string;
  subj_id: number;
  subj: string;
  rl_date: string;
  pdf: string;
  size: string;
  slide: string;
}

export interface PublicationData {
  pub_id: number;
  title: string;
  issn: string;
  subj_id: number;
  subj: string;
  rl_date: string;
  cover: string;
  pdf: string;
  size: string;
}

/**
 * BPS API Client Class
 */
import { supabase } from './supabase';

/**
 * BPS API Client Class
 */
class BPSApiClient {
  /**
   * Make a request to the BPS API through our Supabase Edge Function
   */
  private async request<T>(
    endpoint: string,
    params: Record<string, string | number> = {}
  ): Promise<BPSApiResponse<T>> {
    try {
      const { data, error } = await supabase.functions.invoke('bps-api-proxy', {
        body: {
            endpoint,
            ...params
        }
      });

      if (error) throw error;
      return data;
    } catch (error: any) {
      console.error('BPS API request failed:', error);
      // Return a structured error so the UI handles it gracefully
      return {
          status: 'ERROR',
          error: error.message || 'Failed to fetch data'
      };
    }
  }

  /**
   * Get all BPS domains (provinces, regencies, etc.)
   * @param type - Type of domain: 'all', 'prov', 'kab', 'kabbyprov'
   * @param provId - Province ID (required when type is 'kabbyprov')
   */
  async getDomains(
    type: 'all' | 'prov' | 'kab' | 'kabbyprov' = 'all',
    provId?: string
  ): Promise<BPSApiResponse<[PaginatedResponse<DomainData>, DomainData[]]>> {
    const params: Record<string, string> = { type };
    if (provId && type === 'kabbyprov') {
      params.prov = provId;
    }
    return this.request('domain', params);
  }

  /**
   * Get list of subjects
   * @param domain - Domain ID (4 characters, e.g., '1500' for Jambi)
   * @param lang - Language: 'ind' or 'eng'
   * @param subcat - Subject category ID (optional)
   * @param page - Page number (optional)
   */
  async getSubjects(
    domain: string,
    lang: 'ind' | 'eng' = 'ind',
    subcat?: number,
    page: number = 1
  ): Promise<BPSApiResponse<[PaginatedResponse<SubjectData>, SubjectData[]]>> {
    const params: Record<string, string | number> = {
      model: 'subject',
      domain,
      lang,
      page,
    };
    if (subcat) {
      params.subcat = subcat;
    }
    return this.request('list', params);
  }

  /**
   * Get subject categories
   * @param domain - Domain ID (4 characters)
   * @param lang - Language: 'ind' or 'eng'
   */
  async getSubjectCategories(
    domain: string,
    lang: 'ind' | 'eng' = 'ind'
  ): Promise<BPSApiResponse> {
    return this.request('list', {
      model: 'subjectcategories',
      domain,
      lang,
    });
  }

  /**
   * Get static tables
   * @param domain - Domain ID (4 characters)
   * @param lang - Language: 'ind' or 'eng'
   * @param keyword - Search keyword (optional)
   * @param page - Page number (optional)
   */
  async getStaticTables(
    domain: string,
    lang: 'ind' | 'eng' = 'ind',
    keyword?: string,
    page: number = 1
  ): Promise<BPSApiResponse<[PaginatedResponse<StaticTableData>, StaticTableData[]]>> {
    const params: Record<string, string | number> = {
      model: 'statictable',
      domain,
      lang,
      page,
    };
    if (keyword) {
      params.keyword = keyword;
    }
    return this.request('list', params);
  }

  /**
   * Get press releases
   * @param domain - Domain ID (4 characters)
   * @param lang - Language: 'ind' or 'eng'
   * @param keyword - Search keyword (optional)
   * @param page - Page number (optional)
   */
  async getPressReleases(
    domain: string,
    lang: 'ind' | 'eng' = 'ind',
    keyword?: string,
    page: number = 1
  ): Promise<BPSApiResponse<[PaginatedResponse<PressReleaseData>, PressReleaseData[]]>> {
    const params: Record<string, string | number> = {
      model: 'pressrelease',
      domain,
      lang,
      page,
    };
    if (keyword) {
      params.keyword = keyword;
    }
    return this.request('list', params);
  }

  /**
   * Get publications
   * @param domain - Domain ID (4 characters)
   * @param lang - Language: 'ind' or 'eng'
   * @param keyword - Search keyword (optional)
   * @param page - Page number (optional)
   */
  async getPublications(
    domain: string,
    lang: 'ind' | 'eng' = 'ind',
    keyword?: string,
    page: number = 1
  ): Promise<BPSApiResponse<[PaginatedResponse<PublicationData>, PublicationData[]]>> {
    const params: Record<string, string | number> = {
      model: 'publication',
      domain,
      lang,
      page,
    };
    if (keyword) {
      params.keyword = keyword;
    }
    return this.request('list', params);
  }

  /**
   * Get news
   * @param domain - Domain ID (4 characters)
   * @param lang - Language: 'ind' or 'eng'
   * @param keyword - Search keyword (optional)
   * @param page - Page number (optional)
   */
  async getNews(
    domain: string,
    lang: 'ind' | 'eng' = 'ind',
    keyword?: string,
    page: number = 1
  ): Promise<BPSApiResponse> {
    const params: Record<string, string | number> = {
      model: 'news',
      domain,
      lang,
      page,
    };
    if (keyword) {
      params.keyword = keyword;
    }
    return this.request('list', params);
  }

  /**
   * Get strategic indicators
   * @param domain - Domain ID (4 characters)
   * @param lang - Language: 'ind' or 'eng'
   */
  async getStrategicIndicators(
    domain: string,
    lang: 'ind' | 'eng' = 'ind'
  ): Promise<BPSApiResponse> {
    return this.request('list', {
      model: 'strategicindicator',
      domain,
      lang,
    });
  }
}

// Export a singleton instance
export const bpsApi = new BPSApiClient();

// Export the class for custom instances if needed
export default BPSApiClient;
