"""
Device Checker Module.
Executes ICMP Ping and TCP Socket Probes to determine host availability and latency.
Cross-platform support: Windows, Linux, macOS.
"""
import platform
import subprocess
import socket
import time
import re

class DeviceChecker:
    @staticmethod
    def ping_host(host: str, timeout_seconds: int = 2) -> tuple[bool, float | None]:
        """
        Pings a host using the operating system's native ping tool.
        Returns: (is_reachable: bool, latency_ms: float or None)
        """
        system_os = platform.system().lower()
        
        if system_os == 'windows':
            cmd = ['ping', '-n', '1', '-w', str(timeout_seconds * 1000), host]
        elif system_os == 'darwin':
            cmd = ['ping', '-c', '1', '-W', str(timeout_seconds * 1000), host]
        else: # Linux
            cmd = ['ping', '-c', '1', '-W', str(timeout_seconds), host]
            
        try:
            start_time = time.time()
            result = subprocess.run(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                timeout=timeout_seconds + 1
            )
            elapsed_time_ms = round((time.time() - start_time) * 1000, 1)

            if result.returncode == 0:
                output = result.stdout
                match = re.search(r'time[=<](\d+\.?\d*)\s*ms', output, re.IGNORECASE)
                if match:
                    latency = float(match.group(1))
                    return True, latency
                return True, elapsed_time_ms
            else:
                return False, None
                
        except (subprocess.TimeoutExpired, subprocess.SubprocessError):
            return False, None
        except Exception:
            return False, None

    @staticmethod
    def tcp_socket_probe(host: str, port: int, timeout_seconds: int = 2) -> tuple[bool, float | None]:
        """
        Alternative check using TCP socket handshake.
        Useful when ICMP ping is blocked by network firewalls.
        """
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            sock.settimeout(timeout_seconds)
            start = time.time()
            result = sock.connect_ex((host, port))
            latency = round((time.time() - start) * 1000, 1)
            sock.close()
            if result == 0:
                return True, latency
            return False, None
        except Exception:
            return False, None

    @classmethod
    def check_device(cls, host: str, port: int | None = None, timeout_seconds: int = 2) -> tuple[bool, float | None]:
        is_up, latency = cls.ping_host(host, timeout_seconds)
        if not is_up and port:
            is_up, latency = cls.tcp_socket_probe(host, port, timeout_seconds)
        return is_up, latency
