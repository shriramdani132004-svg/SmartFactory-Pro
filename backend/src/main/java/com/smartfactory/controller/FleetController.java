package com.smartfactory.controller;

import com.smartfactory.dto.FleetMachineDto;
import com.smartfactory.repository.MachineRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/fleet")
public class FleetController {
    private final MachineRepository machines;
    public FleetController(MachineRepository machines) { this.machines = machines; }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    @Transactional(readOnly = true)
    public List<FleetMachineDto> list() {
        return machines.findFleet().stream().map(m -> new FleetMachineDto(
            m.getId(), m.getMachineCode(), m.getName(), m.getLine().getLineCode(),
            m.getCapability(), m.getStatus(), m.getHealthScore(), m.getTemperature(),
            m.getProductionRate(), m.getIsActive())).toList();
    }
}
