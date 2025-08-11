package com.example.meali.common.entity;

import jakarta.persistence.Column;
import jakarta.persistence.MappedSuperclass;
import lombok.Getter;

@MappedSuperclass
@Getter
public abstract class BaseEntity {
    
    @Column(name = "deleted", nullable = false)
    private Boolean deleted = Boolean.FALSE;
    
    /** 소프트 삭제 실행 */
    public void softDelete() {
        this.deleted = Boolean.TRUE;
    }
    
    /** 삭제된 데이터 복구 */
    public void restore() {
        this.deleted = Boolean.FALSE;
    }
    
    /** 삭제 상태 확인
     * @return 삭제된 상태이면 true, 아니면 false
     */
    public boolean isDeleted() {
        return Boolean.TRUE.equals(this.deleted);
    }
}