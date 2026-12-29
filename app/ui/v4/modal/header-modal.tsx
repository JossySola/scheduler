"use client"
import { Button, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, NumberInput, Select, SelectItem, SharedSelection, useDisclosure } from "@heroui/react"
import { SettingsSliders } from "../../icons";
import { useParams } from "next/navigation";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { Table } from "@tanstack/react-table";
import { VTData } from "@/app/hooks/custom";

export default function HeaderModal({table, interval, setInterval, headerType, setHeaderType}: {
    table: Table<VTData>,
    interval: number,
    setInterval: Dispatch<SetStateAction<number>>,
    headerType: SharedSelection,
    setHeaderType: Dispatch<SetStateAction<SharedSelection>>,
}) {
    const { lang } = useParams<{ lang: "es" | "en" }>();
    const {isOpen, onOpen, onOpenChange} = useDisclosure();
    const [selection, setSelection] = useState<SharedSelection>(new Set(headerType));
    const [number, setNumber] = useState<number>(interval);
    useEffect(() => {
        setHeaderType(prev => {
            if (Array.from(prev)[0] !== Array.from(selection)[0]) {
                table.options.meta?.triggerRefresh();
            }
            return selection;
        });
    }, [selection]);
    useEffect(() => {
        // An empty input gives NaN, keep the last valid interval in that case
        if (!Number.isNaN(number)) setInterval(number);
    }, [number]);
    // The default interval is only applied when the user picks another type, otherwise it overwrites the stored one on mount
    const handleSelectionChange = (newSelection: SharedSelection) => {
        setSelection(newSelection);
        if (Array.from(newSelection)[0] === "date") {
            setNumber(1);
        } else if (Array.from(newSelection)[0] === "time") {
            setNumber(30);
        }
    }
    // The header cells keep the interval they were rendered with, so refresh them once the settings are closed
    const handleOpenChange = (open: boolean) => {
        onOpenChange();
        if (!open) {
            table.options.meta?.triggerRefresh();
        }
    }
    return (
        <>
            <Button isIconOnly onPress={onOpen} size="sm" color="primary"><SettingsSliders /></Button>
            <Modal isOpen={isOpen} onOpenChange={handleOpenChange} placement="center">
                <ModalContent>
                    { onClose => (
                        <>
                            <ModalHeader>
                                {lang === "es" ? "Ajustes de encabezado" : "Header settings"}
                            </ModalHeader>
                            <ModalBody>
                                <Select
                                label={ lang === "es" ? "Tipo de encabezados" : "Headers' type" }
                                selectedKeys={selection}
                                onSelectionChange={handleSelectionChange}>
                                    <SelectItem key="text">
                                        {lang === "es" ? "Texto" : "Text"}
                                    </SelectItem>
                                    <SelectItem key="time">
                                        {lang === "es" ? "Tiempo" : "Time"}
                                    </SelectItem>
                                    <SelectItem key="date">
                                        {lang === "es" ? "Fecha" : "Date"}
                                    </SelectItem>                                    
                                </Select>

                                <NumberInput
                                label={ lang === "es" ? "Intervalo de tiempo" : "Time interval" } 
                                value={number} 
                                minValue={1}
                                onValueChange={setNumber} 
                                size="lg" />
                            </ModalBody>
                            <ModalFooter>
                                <Button variant="solid" color="default" onPress={onClose}>{lang === "es" ? "Cerrar" : "Close"}</Button>
                            </ModalFooter>
                        </>
                    )}
                </ModalContent>
            </Modal>
        </>
    )
}