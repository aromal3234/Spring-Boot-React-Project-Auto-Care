package com.luminar.dto;

import jakarta.validation.constraints.NotBlank;

public class UpdateRepairNotesRequest {

    @NotBlank(message = "Repair notes cannot be blank")
    private String repairNotes;

    public String getRepairNotes() {
        return repairNotes;
    }

    public void setRepairNotes(String repairNotes) {
        this.repairNotes = repairNotes;
    }
}