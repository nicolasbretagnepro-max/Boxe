cd "$(dirname "$0")"; export OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
for c in garde jab direct undeux; do bash brouillon.sh $c > w/log_br_$c.txt 2>&1 & done; wait; ls -la w/brouillon-*.mp4
