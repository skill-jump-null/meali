package com.example.meali.websocket.dto;

import com.example.meali.websocket.domain.AnnotationData;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@Builder
public class AnnotationSyncResponse {
    private List<AnnotationData> annotations;
    private String screenShareUserId;
    private String screenShareUserName;
    private boolean screenShareActive;
}