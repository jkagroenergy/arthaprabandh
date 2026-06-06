#!/bin/bash
# Exit immediately if any command fails
set -e

# Curated harmonious color console prints
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0;m' # No Color

echo -e "${CYAN}====================================================${NC}"
echo -e "${GREEN} 🚀  ArthaPrabandha Spring Boot REST API Service Launcher  ${NC}"
echo -e "${CYAN}====================================================${NC}"

# Check if Java is installed
if ! command -v java &> /dev/null; then
    echo -e "${YELLOW}⚠️  Java is not found on your system path.${NC}"
    echo -e "💡 Please make sure JDK 17+ is installed and configured in your shell path."
    exit 1
fi

# Check if Maven is installed (prefer local Maven Wrapper)
if [ -f "./mvnw" ]; then
    MVN_CMD="./mvnw"
elif command -v mvn &> /dev/null; then
    MVN_CMD="mvn"
else
    echo -e "${YELLOW}⚠️  Maven is not installed globally and Maven Wrapper (mvnw) is not found.${NC}"
    echo -e "💡 To install Maven on macOS, run: ${NC}${CYAN}brew install maven${NC}"
    echo -e "💡 Alternatively, download Maven from: https://maven.apache.org/download.cgi"
    exit 1
fi

echo -e "${GREEN}📦 Resolving dependencies and booting application...${NC}\n"
$MVN_CMD spring-boot:run
