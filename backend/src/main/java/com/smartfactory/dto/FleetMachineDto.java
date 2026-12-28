package com.smartfactory.dto;

import java.math.BigDecimal;

/** Read-only projection of a virtual asset. */
public record FleetMachineDto(Long id, String machineCode, String name, String lineCode,
                              String capability, String status, Integer healthScore,
                              BigDecimal temperature, BigDecimal productionRate, Boolean active) {}
