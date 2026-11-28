package com.chickenfun.voucher.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.domain.Page;

import java.util.Collections;
import java.util.List;

/**
 * Standard Paginated Response envelope for ChickenFun Voucher Service.
 * Includes HTTP status code, descriptive message, pagination metadata, and content list.
 *
 * @param <T> Type of items contained in the page
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PageResponse<T> {

    /**
     * HTTP Status code (e.g., 200 for OK)
     */
    @Builder.Default
    private int status = 200;

    /**
     * Optional message or status description
     */
    @Builder.Default
    private String message = "Success";

    /**
     * List of elements on the current page
     */
    private List<T> content;

    /**
     * Current page index (0-based index conforming with Spring Data Page)
     */
    private int page;

    /**
     * Current page number (1-based index convenient for frontend display)
     */
    private int pageNumber;

    /**
     * Number of elements requested per page
     */
    private int size;

    /**
     * Total number of elements across all pages
     */
    private long totalElements;

    /**
     * Total number of pages
     */
    private int totalPages;

    /**
     * Whether this is the first page
     */
    private boolean first;

    /**
     * Whether this is the last page
     */
    private boolean last;

    /**
     * Creates a PageResponse from a Spring Data Page with status 200 OK.
     */
    public static <T> PageResponse<T> of(Page<T> page) {
        return of(page, 200, "Success");
    }

    /**
     * Creates a PageResponse from a Spring Data Page with custom status and message.
     */
    public static <T> PageResponse<T> of(Page<T> page, int status, String message) {
        if (page == null) {
            return empty(status, message);
        }
        return PageResponse.<T>builder()
                .status(status)
                .message(message)
                .content(page.getContent())
                .page(page.getNumber())
                .pageNumber(page.getNumber() + 1)
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .first(page.isFirst())
                .last(page.isLast())
                .build();
    }

    /**
     * Creates an empty PageResponse.
     */
    public static <T> PageResponse<T> empty(int status, String message) {
        return PageResponse.<T>builder()
                .status(status)
                .message(message)
                .content(Collections.emptyList())
                .page(0)
                .pageNumber(1)
                .size(0)
                .totalElements(0)
                .totalPages(0)
                .first(true)
                .last(true)
                .build();
    }
}
