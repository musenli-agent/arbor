#!/bin/sh
set -eu
ssh-keygen -q -t ed25519 -N '' -f /etc/ssh/ssh_host_ed25519_key
install -d -m 700 -o arbor -g arbor /home/arbor/.ssh
install -m 600 -o arbor -g arbor /fixture-key.pub /home/arbor/.ssh/authorized_keys
install -d -m 700 -o arbor -g arbor /home/arbor/workspace
exec /usr/sbin/sshd -D -e -f /etc/ssh/sshd_config
