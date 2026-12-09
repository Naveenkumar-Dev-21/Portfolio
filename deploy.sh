#!/bin/bash

set -e

echo "Deploying Portfolio of forstranger....."
cd ~/Portfolio

echo "Pulling New changes"
git pull origin main

echo "Deploying portfolio ..."
docker-compose up -d --build

echo "Deployment Completed 😉😉😉"

echo "Checking status...." 
curl -I http://localhost:8080
