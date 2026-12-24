#!/bin/bash
# all.sh "cmd1" "cmd2" ...: three at a time
cd /home/user/tools; i=0; for c in "$@"; do i=$((i+1)); (PORT=$((8200+i)) timeout 115 node $c > /tmp/all$i.log 2>&1) & sleep 1; done; wait
i=0; for c in "$@"; do i=$((i+1)); echo "== $c"; grep "PAGEERR\|\[error\|STUCK\|Error" /tmp/all$i.log | head -3 | cut -c1-300; grep " points" /tmp/all$i.log | tail -n 1 | cut -c1-220 || tail -n 1 /tmp/all$i.log | cut -c1-220; done
