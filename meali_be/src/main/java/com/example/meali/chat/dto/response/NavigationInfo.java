package com.example.meali.chat.dto.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class NavigationInfo {
    private boolean hasEarlierMessages;
    private boolean hasLaterMessages;
    private String firstMessageId;
    private String lastMessageId;

    public static NavigationInfo of(boolean hasEarlierMessages, boolean hasLaterMessages,
                                    String firstMessageId, String lastMessageId) {
        return NavigationInfo.builder()
                .hasEarlierMessages(hasEarlierMessages)
                .hasLaterMessages(hasLaterMessages)
                .firstMessageId(firstMessageId)
                .lastMessageId(lastMessageId)
                .build();
    }
}
