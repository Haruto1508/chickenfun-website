package com.chickenfun.mobile.data.remote

import com.chickenfun.mobile.data.model.User
import com.chickenfun.mobile.util.RbacUtils
import com.google.gson.GsonBuilder
import okhttp3.Interceptor
import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import java.util.concurrent.TimeUnit

object NetworkClient {
    const val DEFAULT_EMULATOR_API_URL = "http://10.0.2.2:8080/api/v1/"

    @Volatile
    private var currentUserProvider: () -> User? = { null }

    fun setCurrentUserProvider(provider: () -> User?) {
        currentUserProvider = provider
    }

    fun createApi(baseUrl: String): ChickenFunApi {
        val normalizedBase = if (baseUrl.endsWith("/")) baseUrl else "$baseUrl/"

        val authInterceptor = Interceptor { chain ->
            val roleName = RbacUtils.resolveHeaderRoleFromUser(currentUserProvider()).name
            val request = chain.request().newBuilder()
                .addHeader("Content-Type", "application/json")
                .addHeader("X-User-Role", roleName)
                .addHeader("Authorization", "Bearer $roleName")
                .build()
            chain.proceed(request)
        }

        val logger = HttpLoggingInterceptor().apply {
            level = HttpLoggingInterceptor.Level.BASIC
        }

        val client = OkHttpClient.Builder()
            .addInterceptor(authInterceptor)
            .addInterceptor(logger)
            .connectTimeout(8, TimeUnit.SECONDS)
            .readTimeout(15, TimeUnit.SECONDS)
            .writeTimeout(15, TimeUnit.SECONDS)
            .build()

        val gson = GsonBuilder().setLenient().create()

        return Retrofit.Builder()
            .baseUrl(normalizedBase)
            .client(client)
            .addConverterFactory(GsonConverterFactory.create(gson))
            .build()
            .create(ChickenFunApi::class.java)
    }
}
