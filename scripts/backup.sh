#!/bin/bash

# AgroConnect Backup Automation

SOURCE="/mnt/d/AgroConnect"
BACKUP="/mnt/d/AgroConnect-backups"
DATE=$(date +"%Y-%m-%d_%H-%M-%S")

mkdir -p "$BACKUP"

if [ -d "$SOURCE" ]; then
    tar -czf "$BACKUP/agroconnect_$DATE.tar.gz" \
        --exclude="node_modules" \
        --exclude=".git" \
        -C /mnt/d AgroConnect

    echo "AgroConnect backup completed successfully."
else
    echo "Error: Project directory not found."
    exit 1
fi
