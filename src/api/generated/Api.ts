/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export interface HandlerAspirinProductionAuthenticationResponse {
  access_token?: string;
  data?: HandlerAspirinProductionUserResponse;
  /** @example 3600 */
  expires_in?: number;
  /** @example "Bearer" */
  token_type?: string;
}

export interface HandlerAspirinProductionMessageResponse {
  message?: string;
}

export interface HandlerAspirinProductionUserDataResponse {
  data?: HandlerAspirinProductionUserResponse;
}

export interface HandlerAspirinProductionUserResponse {
  production_user_id?: number;
  production_username?: string;
}

export interface HandlerAspirinSynthesisDraftIconDataResponse {
  data?: HandlerAspirinSynthesisDraftIconResponse;
}

export interface HandlerAspirinSynthesisDraftIconResponse {
  aspirin_stage_count?: number;
  aspirin_stage_id?: number;
}

export interface HandlerAspirinSynthesisStageDataResponse {
  data?: HandlerAspirinSynthesisStageResponse;
}

export interface HandlerAspirinSynthesisStageLikeDataResponse {
  data?: HandlerAspirinSynthesisStageLikeResponse;
}

export interface HandlerAspirinSynthesisStageLikeRequest {
  like?: number;
}

export interface HandlerAspirinSynthesisStageLikeResponse {
  aspirin_synthesis_like_count?: number;
  like?: number;
}

export interface HandlerAspirinSynthesisStagePublicationResponse {
  data?: HandlerAspirinSynthesisStageResponse;
  message?: string;
}

export interface HandlerAspirinSynthesisStageResponse {
  aspirin_stage_description?: string;
  aspirin_stage_id?: number;
  aspirin_stage_image?: string;
  aspirin_stage_name?: string;
  aspirin_stage_video?: string;
  aspirin_synthesis_like_count?: number;
  is_creator?: number;
  is_liked?: number;
  pure_aspirin_yield_percent?: number;
  synthesis_duration_minutes?: number;
}

export interface HandlerAspirinSynthesisStagesDataResponse {
  data?: HandlerAspirinSynthesisStageResponse[];
}

export interface HandlerPublishAspirinSynthesisStageRequest {
  aspirin_stage_description: string;
  pure_aspirin_yield_percent: number;
  synthesis_duration_minutes: number;
}

export interface HandlerRegisterAspirinProductionUserRequest {
  /** @example "aspirin-password" */
  password: string;
  /**
   * @maxLength 100
   * @example "student"
   */
  username: string;
}

import type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  HeadersDefaults,
  ResponseType,
} from "axios";
import axios from "axios";

export type QueryParamsType = Record<string | number, any>;

export interface FullRequestParams
  extends Omit<AxiosRequestConfig, "data" | "params" | "url" | "responseType"> {
  /** set parameter to `true` for call `securityWorker` for this request */
  secure?: boolean;
  /** request path */
  path: string;
  /** content type of request body */
  type?: ContentType;
  /** query params */
  query?: QueryParamsType;
  /** format of response (i.e. response.json() -> format: "json") */
  format?: ResponseType;
  /** request body */
  body?: unknown;
}

export type RequestParams = Omit<
  FullRequestParams,
  "body" | "method" | "query" | "path"
>;

export interface ApiConfig<SecurityDataType = unknown>
  extends Omit<AxiosRequestConfig, "data" | "cancelToken"> {
  securityWorker?: (
    securityData: SecurityDataType | null,
  ) => Promise<AxiosRequestConfig | void> | AxiosRequestConfig | void;
  secure?: boolean;
  format?: ResponseType;
}

export enum ContentType {
  Json = "application/json",
  JsonApi = "application/vnd.api+json",
  FormData = "multipart/form-data",
  UrlEncoded = "application/x-www-form-urlencoded",
  Text = "text/plain",
}

export class HttpClient<SecurityDataType = unknown> {
  public instance: AxiosInstance;
  private securityData: SecurityDataType | null = null;
  private securityWorker?: ApiConfig<SecurityDataType>["securityWorker"];
  private secure?: boolean;
  private format?: ResponseType;

  constructor({
    securityWorker,
    secure,
    format,
    ...axiosConfig
  }: ApiConfig<SecurityDataType> = {}) {
    this.instance = axios.create({
      ...axiosConfig,
      baseURL: axiosConfig.baseURL || "/api",
    });
    this.secure = secure;
    this.format = format;
    this.securityWorker = securityWorker;
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data;
  };

  protected mergeRequestParams(
    params1: AxiosRequestConfig,
    params2?: AxiosRequestConfig,
  ): AxiosRequestConfig {
    const method = params1.method || (params2 && params2.method);

    return {
      ...this.instance.defaults,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...((method &&
          this.instance.defaults.headers[
            method.toLowerCase() as keyof HeadersDefaults
          ]) ||
          {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    };
  }

  protected stringifyFormItem(formItem: unknown) {
    if (typeof formItem === "object" && formItem !== null) {
      return JSON.stringify(formItem);
    } else {
      return `${formItem}`;
    }
  }

  protected createFormData(input: Record<string, unknown>): FormData {
    if (input instanceof FormData) {
      return input;
    }
    return Object.keys(input || {}).reduce((formData, key) => {
      const property = input[key];
      const propertyContent: any[] =
        property instanceof Array ? property : [property];

      for (const formItem of propertyContent) {
        const isFileType = formItem instanceof Blob || formItem instanceof File;
        formData.append(
          key,
          isFileType ? formItem : this.stringifyFormItem(formItem),
        );
      }

      return formData;
    }, new FormData());
  }

  public request = async <T = any, _E = any>({
    secure,
    path,
    type,
    query,
    format,
    body,
    ...params
  }: FullRequestParams): Promise<AxiosResponse<T>> => {
    const secureParams =
      ((typeof secure === "boolean" ? secure : this.secure) &&
        this.securityWorker &&
        (await this.securityWorker(this.securityData))) ||
      {};
    const requestParams = this.mergeRequestParams(params, secureParams);
    const responseFormat = format || this.format || undefined;

    if (
      type === ContentType.FormData &&
      body &&
      body !== null &&
      typeof body === "object"
    ) {
      body = this.createFormData(body as Record<string, unknown>);
    }

    if (
      type === ContentType.Text &&
      body &&
      body !== null &&
      typeof body !== "string"
    ) {
      body = JSON.stringify(body);
    }

    return this.instance.request({
      ...requestParams,
      headers: {
        ...(requestParams.headers || {}),
        ...(type ? { "Content-Type": type } : {}),
      },
      params: query,
      responseType: responseFormat,
      data: body,
      url: path,
    });
  };
}

/**
 * @title Aspirin Production API
 * @version 1.0
 * @baseUrl /api
 * @contact
 *
 * Управление этапами синтеза аспирина. Для защищённых методов укажите Bearer JWT в Authorize.
 */
export class AspirinApi<
  SecurityDataType extends unknown,
> extends HttpClient<SecurityDataType> {
  aspirinStages = {
    /**
     * No description
     *
     * @tags Этапы синтеза аспирина
     * @name GetAspirinStages
     * @summary Опубликованные этапы синтеза аспирина
     * @request GET:/aspirin-stages
     */
    getAspirinStages: (
      query?: {
        /**
         * Максимальная длительность в минутах
         * @min 0
         */
        max_synthesis_duration_minutes?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<
        HandlerAspirinSynthesisStagesDataResponse,
        HandlerAspirinProductionMessageResponse
      >({
        path: `/aspirin-stages`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Этапы синтеза аспирина
     * @name CreateAspirinStage
     * @summary Создание черновика этапа синтеза аспирина
     * @request POST:/aspirin-stages
     * @secure
     */
    createAspirinStage: (
      data: {
        /** Название этапа */
        aspirin_synthesis_stage_name: string;
        /**
         * JPEG, PNG, GIF или WebP, до 10 МБ
         * @format binary
         */
        aspirin_synthesis_stage_image?: File;
        /**
         * MP4, WebM или QuickTime, до 50 МБ
         * @format binary
         */
        aspirin_synthesis_stage_video?: File;
      },
      params: RequestParams = {},
    ) =>
      this.request<
        HandlerAspirinSynthesisStageDataResponse,
        HandlerAspirinProductionMessageResponse
      >({
        path: `/aspirin-stages`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.FormData,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Этапы синтеза аспирина
     * @name GetAspirinDraft
     * @summary Черновик текущего пользователя производства аспирина
     * @request GET:/aspirin-stages/draft
     * @secure
     */
    getAspirinDraft: (params: RequestParams = {}) =>
      this.request<
        HandlerAspirinSynthesisStageDataResponse,
        HandlerAspirinProductionMessageResponse
      >({
        path: `/aspirin-stages/draft`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Этапы синтеза аспирина
     * @name GetAspirinDraftIcon
     * @summary Индикатор черновика этапа синтеза аспирина
     * @request GET:/aspirin-stages/draft-icon
     */
    getAspirinDraftIcon: (params: RequestParams = {}) =>
      this.request<
        HandlerAspirinSynthesisDraftIconDataResponse,
        HandlerAspirinProductionMessageResponse
      >({
        path: `/aspirin-stages/draft-icon`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Этапы синтеза аспирина
     * @name PublishAspirinStage
     * @summary Публикация черновика текущего пользователя
     * @request PUT:/aspirin-stages/draft/publication
     * @secure
     */
    publishAspirinStage: (
      aspirin_stage_publication: HandlerPublishAspirinSynthesisStageRequest,
      params: RequestParams = {},
    ) =>
      this.request<
        HandlerAspirinSynthesisStagePublicationResponse,
        HandlerAspirinProductionMessageResponse
      >({
        path: `/aspirin-stages/draft/publication`,
        method: "PUT",
        body: aspirin_stage_publication,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Этапы синтеза аспирина
     * @name GetAspirinFeed
     * @summary Получить ленту этапов синтеза
     * @request GET:/aspirin-stages/feed
     */
    getAspirinFeed: (params: RequestParams = {}) =>
      this.request<
        HandlerAspirinSynthesisStageDataResponse,
        HandlerAspirinProductionMessageResponse
      >({
        path: `/aspirin-stages/feed`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Этапы синтеза аспирина
     * @name DeleteAspirinStage
     * @summary Логическое удаление своего этапа синтеза
     * @request DELETE:/aspirin-stages/{id}
     * @secure
     */
    deleteAspirinStage: (id: number, params: RequestParams = {}) =>
      this.request<
        HandlerAspirinProductionMessageResponse,
        HandlerAspirinProductionMessageResponse
      >({
        path: `/aspirin-stages/${id}`,
        method: "DELETE",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Этапы синтеза аспирина
     * @name SetAspirinStageLike
     * @summary Поставить или снять лайк текущего пользователя
     * @request POST:/aspirin-stages/{id}/like
     * @secure
     */
    setAspirinStageLike: (
      id: number,
      aspirin_stage_like: HandlerAspirinSynthesisStageLikeRequest,
      params: RequestParams = {},
    ) =>
      this.request<
        HandlerAspirinSynthesisStageLikeDataResponse,
        HandlerAspirinProductionMessageResponse
      >({
        path: `/aspirin-stages/${id}/like`,
        method: "POST",
        body: aspirin_stage_like,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @name GetAspirinStage
     * @summary Этап синтеза аспирина по ID или следующий этап
     * @request GET:/aspirin-stages/feed/{id}
     */
    getAspirinStage: (
      id: number,
      query?: {
        next?: boolean;
      },
      params: RequestParams = {},
    ) =>
      this.request<HandlerAspirinSynthesisStageDataResponse, any>({
        path: `/aspirin-stages/feed/${id}`,
        method: "GET",
        query: query,
        ...params,
      }),
  };
}
