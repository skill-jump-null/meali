package com.example.meali.chat.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class ChatDateResponse {
    private String date;
    private List<ChatMessageResponse> messages;
    private NavigationInfo navigation;
    private DateInfo dateInfo;

    public static ChatDateResponse of(String date, List<ChatMessageResponse> messages,
                                      NavigationInfo navigation, DateInfo dateInfo) {
        return ChatDateResponse.builder()
                .date(date)
                .messages(messages)
                .navigation(navigation)
                .dateInfo(dateInfo)
                .build();
    }
}